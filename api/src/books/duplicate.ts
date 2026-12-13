/**
 * Helpers to tell if a book is already in the catalog.
 *
 * The same book can arrive with a different ISBN format (with or without
 * hyphens) or in a different category, so a book is a duplicate when its
 * ISBN matches an existing book OR when its title and author both match.
 * The extra copies then go on the existing book as copies, instead of a
 * second book row.
 */

export type BookForDuplicateCheck = {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genreId: number;
  totalCopies: number;
  availableCopies: number;
};

export type DuplicateReason = 'isbn' | 'title-author';

export type BookCandidate = {
  title: string;
  author: string;
  isbn: string;
};

/** Compare ISBNs without hyphens or spaces: "978-0-13" and "978013" are one book. */
export function normalizeIsbn(isbn: string): string {
  return isbn.replace(/[\s-]/g, '').toUpperCase();
}

/** Compare titles and authors without case, extra spaces or punctuation. */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Find the first existing book that is the same book as the candidate.
 * Pass `excludeId` when updating a book, so a book never matches itself.
 */
export function findDuplicateBook<T extends BookForDuplicateCheck>(
  books: T[],
  candidate: BookCandidate,
  excludeId?: number,
): { book: T; reason: DuplicateReason } | null {
  const candidateIsbn = normalizeIsbn(candidate.isbn);
  const candidateTitle = normalizeText(candidate.title);
  const candidateAuthor = normalizeText(candidate.author);

  for (const book of books) {
    if (excludeId !== undefined && book.id === excludeId) {
      continue;
    }
    if (candidateIsbn && normalizeIsbn(book.isbn) === candidateIsbn) {
      return { book, reason: 'isbn' };
    }
    if (
      candidateTitle &&
      candidateAuthor &&
      normalizeText(book.title) === candidateTitle &&
      normalizeText(book.author) === candidateAuthor
    ) {
      return { book, reason: 'title-author' };
    }
  }

  return null;
}

/** A random number of copies between 10 and 15, inclusive. */
export function randomCopiesBetween10And15(): number {
  return 10 + Math.floor(Math.random() * 6);
}
