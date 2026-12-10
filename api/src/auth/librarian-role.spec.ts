import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkLibrarianRole } from './librarian-role.js';

function createPrismaMock() {
  return {
    user: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  };
}

describe('checkLibrarianRole', () => {
  let prisma: ReturnType<typeof createPrismaMock>;

  beforeEach(() => {
    prisma = createPrismaMock();
  });

  it('reports an existing librarian without changing the record', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 8,
      email: 'librarian@example.com',
      role: Role.LIBRARIAN,
    });

    await expect(
      checkLibrarianRole(prisma, 'Librarian@Example.com'),
    ).resolves.toEqual({
      id: 8,
      email: 'librarian@example.com',
      role: Role.LIBRARIAN,
      changed: false,
    });
    expect(prisma.user.findFirst).toHaveBeenCalledWith({
      where: {
        email: { equals: 'librarian@example.com', mode: 'insensitive' },
      },
      select: { id: true, email: true, role: true },
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('checks without promoting unless apply is explicitly requested', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 2,
      email: 'patron@example.com',
      role: Role.PATRON,
    });

    const result = await checkLibrarianRole(prisma, 'patron@example.com');

    expect(result).toEqual({
      id: 2,
      email: 'patron@example.com',
      role: Role.PATRON,
      changed: false,
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('promotes an existing patron only when apply is true', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 2,
      email: 'patron@example.com',
      role: Role.PATRON,
    });
    prisma.user.update.mockResolvedValue({
      id: 2,
      email: 'patron@example.com',
      role: Role.LIBRARIAN,
    });

    await expect(
      checkLibrarianRole(prisma, 'patron@example.com', { apply: true }),
    ).resolves.toEqual({
      id: 2,
      email: 'patron@example.com',
      role: Role.LIBRARIAN,
      changed: true,
    });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { role: Role.LIBRARIAN },
      select: { id: true, email: true, role: true },
    });
  });

  it('never creates a missing account', async () => {
    prisma.user.findFirst.mockResolvedValue(null);

    await expect(
      checkLibrarianRole(prisma, 'missing@example.com', { apply: true }),
    ).rejects.toThrow(/No account exists/);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects an invalid email', async () => {
    await expect(
      checkLibrarianRole(prisma, 'not-an-email'),
    ).rejects.toThrow(/valid email/);
    expect(prisma.user.findFirst).not.toHaveBeenCalled();
  });
});
