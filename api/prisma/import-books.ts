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

// Same matching rule as src/books/duplicate.ts. Duplicated here because
// this script runs on its own with tsx.
function normalizeIsbn(isbn: string) {
  return isbn.replace(/[\s-]/g, '').toUpperCase();
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// A random number of copies between 10 and 15 for each book.
function randomCopiesBetween10And15() {
  return 10 + Math.floor(Math.random() * 6);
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

  // Load the catalog once. Match in memory so the same book is found
  // even with a hyphenated ISBN or in a different category.
  const catalog = await prisma.book.findMany({
    select: {
      id: true,
      title: true,
      author: true,
      isbn: true,
      totalCopies: true,
      availableCopies: true,
    },
    orderBy: { id: 'asc' },
  });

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

    const candidateIsbn = normalizeIsbn(isbn);
    const matched =
      catalog.find(
        (row) =>
          candidateIsbn && normalizeIsbn(row.isbn) === candidateIsbn,
      ) ??
      catalog.find(
        (row) =>
          normalizeText(row.title) === normalizeText(book.title) &&
          normalizeText(row.author) === normalizeText(book.author),
      );

    if (matched) {
      const existingBook = matched;
      const copies = randomCopiesBetween10And15();
      const defaultDescription = `${book.title} by ${book.author}.`;
      const currentBook = await prisma.book.findUnique({
        where: { id: existingBook.id },
      });
      const currentDescription = currentBook?.description?.trim() ?? '';
      const shouldUpdateDescription =
        !currentDescription || currentDescription === defaultDescription;

      await prisma.book.update({
        where: { id: existingBook.id },
        data: {
          title: book.title,
          author: book.author,
          genreId: genre.id,
          publisher: metadata.publisher ?? currentBook?.publisher,
          publishedYear:
            metadata.publishedYear ?? currentBook?.publishedYear,
          pageCount: metadata.pageCount ?? currentBook?.pageCount,
          coverImage: metadata.coverImage ?? currentBook?.coverImage,
          coverSource: metadata.coverImage
            ? 'openlibrary'
            : currentBook?.coverSource,
          ...(shouldUpdateDescription ? { description: book.description } : {}),
          // Only books with no real copies yet get 10-15 copies.
          // Re-running the import does not grow the copies every time.
          ...(currentBook && currentBook.totalCopies <= 1
            ? {
                totalCopies: { increment: copies },
                availableCopies: { increment: copies },
              }
            : {}),
        },
      });
      const row = catalog.find((item) => item.id === existingBook.id);
      if (row) {
        row.title = book.title;
        row.author = book.author;
      }
      updated += 1;
    } else {
      const copies = randomCopiesBetween10And15();
      const createdBook = await prisma.book.create({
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
          totalCopies: copies,
          availableCopies: copies,
          genreId: genre.id,
          digitalAvailable: false,
        },
      });
      catalog.push({
        id: createdBook.id,
        title: createdBook.title,
        author: createdBook.author,
        isbn: createdBook.isbn,
        totalCopies: createdBook.totalCopies,
        availableCopies: createdBook.availableCopies,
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
