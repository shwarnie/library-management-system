import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const prisma = new PrismaClient();

type ImportedBook = {
  title: string;
  author: string;
  genre: string;
  description: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function fetchMetadata(title: string, author: string) {
  const url = new URL('https://openlibrary.org/search.json');
  url.searchParams.set('title', title);
  url.searchParams.set('author', author);
  url.searchParams.set('limit', '1');
  url.searchParams.set(
    'fields',
    'title,author_name,isbn,first_publish_year,publisher,cover_i,language,number_of_pages_median',
  );

  try {
    const response = await fetch(url);
    if (!response.ok) return {};
    const data = (await response.json()) as { docs?: any[] };
    const doc = data.docs?.[0];
    if (!doc) return {};
    return {
      isbn: Array.isArray(doc.isbn) ? doc.isbn[0] : undefined,
      publishedYear:
        typeof doc.first_publish_year === 'number' ? doc.first_publish_year : undefined,
      publisher: Array.isArray(doc.publisher) ? doc.publisher[0] : undefined,
      pageCount:
        typeof doc.number_of_pages_median === 'number'
          ? doc.number_of_pages_median
          : undefined,
      coverImage:
        typeof doc.cover_i === 'number'
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
          : undefined,
    };
  } catch {
    return {};
  }
}

async function main() {
  const filePath = resolve(__dirname, 'books-98.json');
  const books = JSON.parse(readFileSync(filePath, 'utf8')) as ImportedBook[];

  let created = 0;
  let updated = 0;
  let missingIsbn = 0;

  for (const book of books) {
    const genreSlug = slugify(book.genre);
    const genre = await prisma.genre.upsert({
      where: { slug: genreSlug },
      update: { name: book.genre },
      create: { name: book.genre, slug: genreSlug },
    });

    const metadata = await fetchMetadata(book.title, book.author);
    const isbn =
      metadata.isbn ??
      `OL-${slugify(book.title)}-${slugify(book.author)}`;
    if (!metadata.isbn) missingIsbn += 1;

    const existing = await prisma.book.findUnique({ where: { isbn } });

    if (existing) {
      const defaultDescription = `${book.title} by ${book.author}.`;
      const currentDescription = existing.description?.trim() ?? '';
      const shouldUpdateDescription =
        !currentDescription || currentDescription === defaultDescription;

      await prisma.book.update({
        where: { id: existing.id },
        data: {
          title: book.title,
          author: book.author,
          genreId: genre.id,
          publisher: metadata.publisher ?? existing.publisher,
          publishedYear: metadata.publishedYear ?? existing.publishedYear,
          pageCount: metadata.pageCount ?? existing.pageCount,
          coverImage: metadata.coverImage ?? existing.coverImage,
          coverSource: metadata.coverImage
            ? 'openlibrary'
            : existing.coverSource,
          ...(shouldUpdateDescription ? { description: book.description } : {}),
        },
      });
      updated += 1;
    } else {
      await prisma.book.create({
        data: {
          title: book.title,
          author: book.author,
          isbn,
          description: book.description,
          publisher: metadata.publisher,
          publishedYear: metadata.publishedYear,
          pageCount: metadata.pageCount,
          coverImage: metadata.coverImage,
          coverSource: metadata.coverImage ? 'openlibrary' : null,
          totalCopies: 1,
          availableCopies: 1,
          genreId: genre.id,
          digitalAvailable: false,
        },
      });
      created += 1;
    }

    // Be polite to Open Library.
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 150));
  }

  console.log(`Imported ${books.length} books.`);
  console.log(`Created: ${created}`);
  console.log(`Updated: ${updated}`);
  console.log(`Missing ISBN fallback used: ${missingIsbn}`);
}

main()
  .catch((error) => {
    console.error('Book import failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
