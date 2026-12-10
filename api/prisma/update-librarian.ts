import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { updateLibrarianCredentials } from '../src/auth/librarian-credential-updater.js';

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`${name} must be set.`);
  }
  return value;
}

const prisma = new PrismaClient();

try {
  await updateLibrarianCredentials(prisma, {
    currentEmail: requiredEnv('LIBRARIAN_CURRENT_EMAIL'),
    name: requiredEnv('LIBRARIAN_NAME'),
    email: requiredEnv('LIBRARIAN_EMAIL'),
    password: requiredEnv('LIBRARIAN_PASSWORD'),
  });
  console.log('Existing librarian credentials updated.');
} finally {
  await prisma.$disconnect();
}
