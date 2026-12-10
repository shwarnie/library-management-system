import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { checkLibrarianRole } from '../src/auth/librarian-role.js';

const apply = process.argv.includes('--apply');
const email = process.env.LIBRARIAN_EMAIL;

if (!email?.trim()) {
  console.error(
    'Set LIBRARIAN_EMAIL to the existing account email before running this check.',
  );
  process.exitCode = 1;
} else {
  const prisma = new PrismaClient();

  try {
    const result = await checkLibrarianRole(prisma, email, { apply });

    console.log(
      `Account ${result.email} (id ${result.id}) has role ${result.role} in this API database.`,
    );

    if (result.changed) {
      console.log('Role updated to LIBRARIAN. Sign out and sign in again.');
    } else if (result.role !== Role.LIBRARIAN) {
      console.log(
        'This account is not a librarian here. Re-run with --apply to promote this existing account, or correct DATABASE_URL if this is the wrong database.',
      );
    } else {
      console.log('No database change was needed.');
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
