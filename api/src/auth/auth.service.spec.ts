import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AuthService login', () => {
  let service: AuthService;
  let findUnique: ReturnType<typeof vi.fn>;
  let signAsync: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    findUnique = vi.fn();
    signAsync = vi.fn().mockResolvedValue('signed-token');
    const prisma = { user: { findUnique } };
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

      await expect(service.login({ email: 'user@example.com', password })).resolves.toEqual({
        access_token: 'signed-token',
        user: {
          id: 8,
          name: 'Test User',
          email: 'user@example.com',
          role,
        },
      });
      expect(signAsync).toHaveBeenCalledWith({
        sub: 8,
        email: 'user@example.com',
        role,
      });
    });
  }
});
