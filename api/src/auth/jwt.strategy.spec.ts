import { UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtStrategy } from './jwt.strategy.js';

function createStrategy() {
  const findUnique = vi.fn();
  const prisma = { user: { findUnique } };
  const strategy = new JwtStrategy(prisma as unknown as PrismaService);
  return { strategy, findUnique };
}

const validPayload = {
  sub: 8,
  email: 'user@example.com',
  role: Role.PATRON,
};

describe('JwtStrategy', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-only-jwt-secret-at-least-32-characters';
  });

  it('returns the role currently stored in the database', async () => {
    const { strategy, findUnique } = createStrategy();
    findUnique.mockResolvedValue({
      id: 8,
      email: 'user@example.com',
      role: Role.LIBRARIAN,
    });

    await expect(strategy.validate(validPayload)).resolves.toEqual({
      userId: 8,
      email: 'user@example.com',
      role: Role.LIBRARIAN,
    });
  });

  it('does not elevate a token that claims a role the database does not grant', async () => {
    const { strategy, findUnique } = createStrategy();
    findUnique.mockResolvedValue({
      id: 8,
      email: 'user@example.com',
      role: Role.PATRON,
    });

    await expect(
      strategy.validate({ ...validPayload, role: Role.LIBRARIAN }),
    ).resolves.toEqual({
      userId: 8,
      email: 'user@example.com',
      role: Role.PATRON,
    });
  });

  it('rejects a token whose user no longer exists', async () => {
    const { strategy, findUnique } = createStrategy();
    findUnique.mockResolvedValue(null);

    await expect(strategy.validate(validPayload)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it.each([
    ['non-numeric subject', { ...validPayload, sub: '8' }],
    ['missing subject', { ...validPayload, sub: undefined }],
    ['non-string email', { ...validPayload, email: 42 }],
    ['invalid role', { ...validPayload, role: 'ADMIN' }],
  ])('rejects a token with %s', async (_description, payload) => {
    const { strategy, findUnique } = createStrategy();

    await expect(
      strategy.validate(payload as never),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(findUnique).not.toHaveBeenCalled();
  });
});
