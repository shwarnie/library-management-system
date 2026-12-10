import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseAuthService } from './supabase-auth.service.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { GoogleSignInDto } from './dto/google-sign-in.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { REFRESH_TOKEN_TTL_MS } from './token-config.js';

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
const PASSWORD_HASH_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const RESET_REQUEST_MESSAGE =
  'If an account exists for that email, a reset link is on its way. It expires in 1 hour.';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

interface TokenUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: TokenUser;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly supabaseAuth: SupabaseAuthService,
  ) {}

  async register(data: RegisterDto): Promise<TokenPair> {
    const password = await bcrypt.hash(data.password, PASSWORD_HASH_ROUNDS);

    let user;
    try {
      user = await this.prisma.user.create({
        data: {
          name: data.name.trim(),
          email: data.email.trim().toLowerCase(),
          password,
          role: Role.PATRON,
        },
        select: publicUserSelect,
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists');
      }

      throw error;
    }

    return this.issueToken(user);
  }

  async login(data: LoginDto): Promise<TokenPair> {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email.trim().toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  /**
   * Signs in with a verified Google session. The verified email decides
   * which account is used, so an existing account keeps its role and history
   * and a new email becomes a PATRON. The client never supplies the email or
   * the role.
   */
  async googleSignIn(data: GoogleSignInDto): Promise<TokenPair> {
    const profile = await this.supabaseAuth.verifyGoogleAccessToken(
      data.accessToken,
    );
    const email = profile.email.trim().toLowerCase();

    let user = await this.prisma.user.findUnique({
      where: { email },
      select: publicUserSelect,
    });

    if (!user) {
      // Google accounts have no password: store an unguessable hash so the
      // column stays filled and password login cannot work for this account.
      const password = await bcrypt.hash(
        randomBytes(32).toString('hex'),
        PASSWORD_HASH_ROUNDS,
      );

      try {
        user = await this.prisma.user.create({
          data: {
            name: profile.name?.trim() || email.split('@')[0],
            email,
            password,
            role: Role.PATRON,
          },
          select: publicUserSelect,
        });
      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === 'P2002'
        ) {
          // Another request created the account first: use it.
          user = await this.prisma.user.findUnique({
            where: { email },
            select: publicUserSelect,
          });
        } else {
          throw error;
        }
      }
    }

    if (!user) {
      throw new UnauthorizedException('Google sign-in could not be completed.');
    }

    return this.issueToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  /**
   * Rotates a refresh token: the presented token is invalidated and replaced,
   * so a stolen token stops working as soon as the legitimate client refreshes.
   */
  async refresh(data: RefreshTokenDto): Promise<TokenPair> {
    const user = await this.prisma.user.findUnique({
      where: { refreshTokenHash: this.hashToken(data.refreshToken) },
    });

    if (
      !user ||
      !user.refreshTokenExpiresAt ||
      user.refreshTokenExpiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException('This session has expired. Sign in again.');
    }

    return this.issueToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  async logout(data: RefreshTokenDto): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { refreshTokenHash: this.hashToken(data.refreshToken) },
      select: { id: true },
    });

    if (user) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenHash: null, refreshTokenExpiresAt: null },
      });
    }

    return { message: 'You have been signed out.' };
  }

  async requestPasswordReset(data: ForgotPasswordDto) {
    const email = data.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      return { message: RESET_REQUEST_MESSAGE };
    }

    const token = randomBytes(32).toString('hex');
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetTokenHash: this.hashToken(token),
        passwordResetExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        // A password reset invalidates existing sessions.
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      },
    });

    const appUrl = (process.env.APP_URL ?? 'http://localhost:5173').replace(
      /\/+$/,
      '',
    );
    const resetUrl = `${appUrl}/reset-password?token=${token}`;

    try {
      await this.mailService.sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    } catch (error) {
      // No email address in the log: it is personal data.
      this.logger.error(
        `Could not send a password reset email for user ${user.id}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    return {
      message: RESET_REQUEST_MESSAGE,
      ...(process.env.NODE_ENV === 'production' ? {} : { resetUrl }),
    };
  }

  async resetPassword(data: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { passwordResetTokenHash: this.hashToken(data.token.trim()) },
    });

    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt.getTime() < Date.now()
    ) {
      throw new BadRequestException(
        'This reset link is invalid or has expired. Request a new one.',
      );
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: await bcrypt.hash(data.password, PASSWORD_HASH_ROUNDS),
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      },
    });

    return {
      message: 'Your password was updated. Sign in with your new password.',
    };
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async issueToken(user: TokenUser): Promise<TokenPair> {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = randomBytes(48).toString('hex');
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        refreshTokenHash: this.hashToken(refreshToken),
        refreshTokenExpiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: ACCESS_TOKEN_TTL_SECONDS,
      user,
    };
  }
}
