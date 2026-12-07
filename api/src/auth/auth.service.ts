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
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const RESET_REQUEST_MESSAGE =
  'If an account exists for that email, a reset link is on its way. It expires in 1 hour.';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async register(data: RegisterDto) {
    const password = await bcrypt.hash(data.password, 12);

    let user;
    try {
      user = await this.prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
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

  async login(data: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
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

  async requestPasswordReset(data: ForgotPasswordDto) {
    const email = data.email.trim();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      return { message: RESET_REQUEST_MESSAGE };
    }

    const token = randomBytes(32).toString('hex');
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetTokenHash: this.hashResetToken(token),
        passwordResetExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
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
      this.logger.error(
        `Could not send a password reset email to ${user.email}`,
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
      where: { passwordResetTokenHash: this.hashResetToken(data.token.trim()) },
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
        password: await bcrypt.hash(data.password, 12),
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
    });

    return { message: 'Your password was updated. Sign in with your new password.' };
  }

  private hashResetToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async issueToken(user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  }) {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { access_token: accessToken, user };
  }
}
