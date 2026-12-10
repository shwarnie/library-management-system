import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { findCoverUrl } from '../src/books/cover-lookup.js';

const prisma = new PrismaClient();
const dryRun = process.argv.includes('--dry-run');

async function main() {
  const books = await prisma.book.findMany({
    where: { OR: [{ coverImage: null }, { coverImage: '' }] },
    select: { id: true, title: true, isbn: true },
    orderBy: { id: 'asc' },
  });
  const foundTitles: string[] = [];
  const missingTitles: string[] = [];

  for (const [index, book] of books.entries()) {
    const coverUrl = await findCoverUrl(book.isbn);
    if (coverUrl) {
      foundTitles.push(book.title);
      if (dryRun) {
        console.log(`[dry-run] Would set cover for "${book.title}": ${coverUrl}`);
      } else {
        await prisma.book.update({
          where: { id: book.id },
          data: { coverImage: coverUrl },
        });
        console.log(`Updated cover for "${book.title}".`);
      }
    } else {
      missingTitles.push(book.title);
    }

    if (index < books.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  console.log(`${dryRun ? 'Covers that would be set' : 'Covers set'}: ${foundTitles.length}`);
  console.log(foundTitles.length ? foundTitles.join('\n') : '(none)');
  console.log(`Missing covers: ${missingTitles.length}`);
  console.log(missingTitles.length ? missingTitles.join('\n') : '(none)');
}

main()
  .catch((error: unknown) => {
    console.error('Cover backfill failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
