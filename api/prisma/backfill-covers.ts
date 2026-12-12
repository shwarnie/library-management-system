import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { findCoverUrl } from '../src/books/cover-lookup.js';

const prisma = new PrismaClient();
const dryRun = process.argv.includes('--dry-run');

async function main() {
  const books = await prisma.book.findMany({
    where: { OR: [{ coverImage: null }, { coverImage: '' }] },
    select: { id: true, title: true, author: true, isbn: true },
    orderBy: { id: 'asc' },
  });
  const foundTitles: string[] = [];
  const missingTitles: string[] = [];

  for (const [index, book] of books.entries()) {
    const coverUrl = await findCoverUrl({
      isbn: book.isbn,
      title: book.title,
      author: book.author,
    });
    if (coverUrl) {
      foundTitles.push(book.title);
      const coverSource = coverUrl.includes('openlibrary.org')
        ? 'openlibrary'
        : coverUrl.includes('googleapis.com') || coverUrl.includes('google.com')
          ? 'google'
          : 'remote';
      if (dryRun) {
        console.log(`[dry-run] Would set cover for "${book.title}": ${coverUrl}`);
      } else {
        await prisma.book.update({
          where: { id: book.id },
          data: { coverImage: coverUrl, coverSource },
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
