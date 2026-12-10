import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

function hash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

describe('AuthService', () => {
  let service: AuthService;
  let findUnique: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;
  let signAsync: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    findUnique = vi.fn();
    update = vi.fn().mockResolvedValue({});
    signAsync = vi.fn().mockResolvedValue('signed-token');
    const prisma = { user: { findUnique, update } };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: { signAsync } },
        { provide: MailService, useValue: {} },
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

  it('clears the stored refresh token on logout', async () => {
    findUnique.mockResolvedValue({ id: 8 });

    await service.logout({ refreshToken: 'c'.repeat(96) });

    expect(update).toHaveBeenCalledWith({
      where: { id: 8 },
      data: { refreshTokenHash: null, refreshTokenExpiresAt: null },
    });
  });
});
