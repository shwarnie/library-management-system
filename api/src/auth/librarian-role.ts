import { Role } from '@prisma/client';
import type { PrismaClient } from '@prisma/client';
import { isEmail } from 'class-validator';

export interface LibrarianRoleResult {
  id: number;
  email: string;
  role: Role;
  changed: boolean;
}

/**
 * Checks the role of an existing account in the database the API actually uses.
 * Promotion only happens when `apply` is explicitly true; accounts are never
 * created, deleted, or given a new password here.
 */
export async function checkLibrarianRole(
  prisma: Pick<PrismaClient, 'user'>,
  email: string,
  { apply = false }: { apply?: boolean } = {},
): Promise<LibrarianRoleResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isEmail(normalizedEmail)) {
    throw new Error('LIBRARIAN_EMAIL must be a valid email address.');
  }

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    throw new Error(
      'No account exists for LIBRARIAN_EMAIL in the database this API uses. Create the account first; no duplicate account was created.',
    );
  }

  if (user.role === Role.LIBRARIAN || !apply) {
    return { ...user, changed: false };
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { role: Role.LIBRARIAN },
    select: { id: true, email: true, role: true },
  });

  return { ...updated, changed: true };
}
