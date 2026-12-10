import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { SupabaseAuthService } from './supabase-auth.service.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

function hash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

describe('AuthService', () => {
  let service: AuthService;
  let findUnique: ReturnType<typeof vi.fn>;
  let create: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;
  let signAsync: ReturnType<typeof vi.fn>;
  let verifyGoogleAccessToken: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    findUnique = vi.fn();
    create = vi.fn();
    update = vi.fn().mockResolvedValue({});
    signAsync = vi.fn().mockResolvedValue('signed-token');
    verifyGoogleAccessToken = vi.fn();
    const prisma = { user: { findUnique, create, update } };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: { signAsync } },
        { provide: MailService, useValue: {} },
        { provide: SupabaseAuthService, useValue: { verifyGoogleAccessToken } },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  for (const role of [Role.LIBRARIAN, Role.PATRON]) {
    it(`returns ${role} in the user response and signed token`, async () => {
      const password = 'a-valid-test-password';
      const passwordHash = await bcrypt.hash(password, 4);
      findUnique.mockResolvedValue({
        id: 8,
        name: 'Test User',
        email: 'user@example.com',
        password: passwordHash,
        role,
      });

      const result = await service.login({ email: 'user@example.com', password });

      expect(result.access_token).toBe('signed-token');
      expect(result.expires_in).toBe(900);
      expect(result.refresh_token).toMatch(/^[0-9a-f]{96}$/);
      expect(result.user).toEqual({
        id: 8,
        name: 'Test User',
        email: 'user@example.com',
        role,
      });
      expect(signAsync).toHaveBeenCalledWith({
        sub: 8,
        email: 'user@example.com',
        role,
      });
      // The refresh token is stored hashed, never in clear text.
      expect(update).toHaveBeenCalledWith({
        where: { id: 8 },
        data: {
          refreshTokenHash: hash(result.refresh_token),
          refreshTokenExpiresAt: expect.any(Date),
        },
      });
    });
  }

  it('rejects a login with the wrong password without issuing tokens', async () => {
    findUnique.mockResolvedValue({
      id: 8,
      name: 'Test User',
      email: 'user@example.com',
      password: await bcrypt.hash('the-right-password', 4),
      role: Role.PATRON,
    });

    await expect(
      service.login({ email: 'user@example.com', password: 'the-wrong-password' }),
    ).rejects.toThrow('Invalid email or password');
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('rotates a valid refresh token', async () => {
    findUnique.mockResolvedValue({
      id: 8,
      name: 'Test User',
      email: 'user@example.com',
      role: Role.LIBRARIAN,
      refreshTokenExpiresAt: new Date(Date.now() + 60_000),
    });

    const result = await service.refresh({ refreshToken: 'a'.repeat(96) });

    expect(findUnique).toHaveBeenCalledWith({
      where: { refreshTokenHash: hash('a'.repeat(96)) },
    });
    expect(result.access_token).toBe('signed-token');
    expect(result.refresh_token).not.toBe('a'.repeat(96));
  });

  it('rejects an expired refresh token', async () => {
    findUnique.mockResolvedValue({
      id: 8,
      name: 'Test User',
      email: 'user@example.com',
      role: Role.PATRON,
      refreshTokenExpiresAt: new Date(Date.now() - 1),
    });

    await expect(service.refresh({ refreshToken: 'b'.repeat(96) })).rejects.toThrow(
      'This session has expired. Sign in again.',
    );
  });

  describe('googleSignIn', () => {
    it('creates a PATRON from the verified email, ignoring any client role', async () => {
      verifyGoogleAccessToken.mockResolvedValue({
        uid: 'supabase-user-id',
        email: 'New.Reader@Example.com',
        name: 'New Reader',
      });
      findUnique.mockResolvedValue(null);
      create.mockResolvedValue({
        id: 21,
        name: 'New Reader',
        email: 'new.reader@example.com',
        role: Role.PATRON,
      });

      const result = await service.googleSignIn({
        accessToken: 'supabase-access-token',
        role: 'LIBRARIAN',
      } as never);

      expect(findUnique).toHaveBeenCalledWith({
        where: { email: 'new.reader@example.com' },
        select: expect.any(Object),
      });
      expect(create).toHaveBeenCalledWith({
        data: {
          name: 'New Reader',
          email: 'new.reader@example.com',
          password: expect.stringMatching(/^\$2[aby]\$/),
          role: Role.PATRON,
        },
        select: expect.any(Object),
      });
      expect(result.user.role).toBe(Role.PATRON);
      expect(result.access_token).toBe('signed-token');
      expect(result.refresh_token).toMatch(/^[0-9a-f]{96}$/);
    });

    it('signs an existing librarian in with their stored role', async () => {
      verifyGoogleAccessToken.mockResolvedValue({
        uid: 'supabase-user-id',
        email: 'marysharnie@gmail.com',
      });
      findUnique.mockResolvedValue({
        id: 5,
        name: 'Tella Bella',
        email: 'marysharnie@gmail.com',
        role: Role.LIBRARIAN,
      });

      const result = await service.googleSignIn({ accessToken: 'supabase-access-token' });

      expect(create).not.toHaveBeenCalled();
      expect(result.user).toEqual({
        id: 5,
        name: 'Tella Bella',
        email: 'marysharnie@gmail.com',
        role: Role.LIBRARIAN,
      });
      expect(signAsync).toHaveBeenCalledWith({
        sub: 5,
        email: 'marysharnie@gmail.com',
        role: Role.LIBRARIAN,
      });
    });

    it('refuses to issue tokens when the Google session does not verify', async () => {
      verifyGoogleAccessToken.mockRejectedValue(
        new Error('Google sign-in could not be verified. Please try again.'),
      );

      await expect(
        service.googleSignIn({ accessToken: 'forged' }),
      ).rejects.toThrow('Google sign-in could not be verified');
      expect(findUnique).not.toHaveBeenCalled();
      expect(signAsync).not.toHaveBeenCalled();
    });
  });

  it('clears the stored refresh token on logout', async () => {
    findUnique.mockResolvedValue({ id: 8 });

    await service.logout({ refreshToken: 'c'.repeat(96) });

    expect(update).toHaveBeenCalledWith({
      where: { id: 8 },
      data: { refreshTokenHash: null, refreshTokenExpiresAt: null },
    });
  });
});
