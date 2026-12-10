import { Role, type PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { vi } from 'vitest';
import {
  updateLibrarianCredentials,
  type LibrarianCredentialChange,
} from './librarian-credential-updater.js';

const credentials: LibrarianCredentialChange = {
  currentEmail: 'old.reader@example.com',
  name: 'Updated Librarian',
  email: 'new.reader@example.com',
  password: 'NewStrongPass123!',
};

function createPrismaMock() {
  const findUnique = vi.fn();
  const update = vi.fn();
  const prisma = {
    user: { findUnique, update },
  } as unknown as Pick<PrismaClient, 'user'>;

  return { prisma, findUnique, update };
}

describe('updateLibrarianCredentials', () => {
  it('updates only the existing librarian and hashes the new password', async () => {
    const { prisma, findUnique, update } = createPrismaMock();
    findUnique
      .mockResolvedValueOnce({ id: 7, role: Role.LIBRARIAN })
      .mockResolvedValueOnce(null);
    update.mockResolvedValue({});

    await updateLibrarianCredentials(prisma, credentials);

    expect(update).toHaveBeenCalledOnce();
    const updateData = update.mock.calls[0][0].data;
    expect(updateData).toMatchObject({
      name: credentials.name,
      email: credentials.email,
    });
    expect(await bcrypt.compare(credentials.password, updateData.password)).toBe(
      true,
    );
    expect(update.mock.calls[0][0].where).toEqual({ id: 7 });
  });

  it('refuses to update when the old email is not a librarian account', async () => {
    const { prisma, findUnique, update } = createPrismaMock();
    findUnique.mockResolvedValue(null);

    await expect(
      updateLibrarianCredentials(prisma, credentials),
    ).rejects.toThrow('No librarian account was found');
    expect(update).not.toHaveBeenCalled();
  });

  it('refuses to take an email already used by another account', async () => {
    const { prisma, findUnique, update } = createPrismaMock();
    findUnique
      .mockResolvedValueOnce({ id: 7, role: Role.LIBRARIAN })
      .mockResolvedValueOnce({ id: 9 });

    await expect(
      updateLibrarianCredentials(prisma, credentials),
    ).rejects.toThrow('The new librarian email is already in use');
    expect(update).not.toHaveBeenCalled();
  });
});
