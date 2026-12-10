import { Role } from '@prisma/client';
import type { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { isEmail } from 'class-validator';

export interface LibrarianCredentialChange {
  currentEmail: string;
  name: string;
  email: string;
  password: string;
}

export async function updateLibrarianCredentials(
  prisma: Pick<PrismaClient, 'user'>,
  change: LibrarianCredentialChange,
): Promise<void> {
  const currentEmail = change.currentEmail.trim().toLowerCase();
  const email = change.email.trim().toLowerCase();
  const name = change.name.trim();

  if (!isEmail(currentEmail) || !isEmail(email)) {
    throw new Error('Current and new librarian emails must be valid email addresses.');
  }
  if (!name) {
    throw new Error('LIBRARIAN_NAME must not be empty.');
  }
  if (change.password.trim().length === 0 || change.password.length < 16) {
    throw new Error('LIBRARIAN_PASSWORD must be at least 16 characters long.');
  }

  const current = await prisma.user.findUnique({
    where: { email: currentEmail },
    select: { id: true, role: true },
  });
  if (!current || current.role !== Role.LIBRARIAN) {
    throw new Error('No librarian account was found for LIBRARIAN_CURRENT_EMAIL.');
  }

  if (email !== currentEmail) {
    const emailOwner = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (emailOwner && emailOwner.id !== current.id) {
      throw new Error('The new librarian email is already in use.');
    }
  }

  const password = await bcrypt.hash(change.password, 12);
  await prisma.user.update({
    where: { id: current.id },
    data: { name, email, password },
  });
}
