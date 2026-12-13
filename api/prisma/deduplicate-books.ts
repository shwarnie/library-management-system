import { PrismaClient } from '@prisma/client';

/**
 * Merge duplicate book rows in the database.
 *
 * Run it first with no flag. It only prints what it will do:
 *   npx tsx prisma/deduplicate-books.ts
 * Then merge the duplicates:
 *   npx tsx prisma/deduplicate-books.ts --apply
 *
 * Rule (same as src/books/duplicate.ts, copied here because this script
 * runs on its own): two rows are the same book when the ISBN matches
 * (hyphens ignored) or when title and author both match.
 * The first row (lowest id) is kept. Its copies become the sum of all
 * copies in the group. Borrow requests move to the kept row. Reviews
 * move to the kept row, except a review by a user who already reviewed
 * the kept book, which is removed. The other rows are then deleted.
 * All changes for one group happen together or not at all.
 */

const prisma = new PrismaClient();

const apply = process.argv.includes('--apply');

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

type BookRow = {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genreId: number;
  totalCopies: number;
  availableCopies: number;
};

/** Join book indexes that are the same book. Returns groups of book rows. */
function groupDuplicates(books: BookRow[]): BookRow[][] {
  const parent = books.map((_, index) => index);

  function findRoot(index: number): number {
    let root = index;
    while (parent[root] !== root) root = parent[root];
    let current = index;
    while (parent[current] !== root) {
      const next = parent[current];
      parent[current] = root;
      current = next;
    }
    return root;
  }

  function union(a: number, b: number) {
    const rootA = findRoot(a);
    const rootB = findRoot(b);
    if (rootA !== rootB) parent[Math.max(rootA, rootB)] = Math.min(rootA, rootB);
  }

  const byIsbn = new Map<string, number>();
  const byTitleAuthor = new Map<string, number>();

  books.forEach((book, index) => {
    const isbn = normalizeIsbn(book.isbn ?? '');
    if (isbn) {
      const seen = byIsbn.get(isbn);
      if (seen !== undefined) union(index, seen);
      else byIsbn.set(isbn, index);
    }

    const key = `${normalizeText(book.title)}\n${normalizeText(book.author)}`;
    if (key.trim()) {
      const seen = byTitleAuthor.get(key);
      if (seen !== undefined) union(index, seen);
      else byTitleAuthor.set(key, index);
    }
  });

  const groups = new Map<number, BookRow[]>();
  books.forEach((book, index) => {
    const root = findRoot(index);
    const group = groups.get(root) ?? [];
    group.push(book);
    groups.set(root, group);
  });

  return [...groups.values()]
    .filter((group) => group.length > 1)
    .map((group) => [...group].sort((a, b) => a.id - b.id))
    .sort((a, b) => a[0].id - b[0].id);
}

async function main() {
  const books = await prisma.book.findMany({
    select: {
      id: true,
      title: true,
      author: true,
      isbn: true,
      genreId: true,
      totalCopies: true,
      availableCopies: true,
    },
    orderBy: { id: 'asc' },
  });

  const groups = groupDuplicates(books);

  if (groups.length === 0) {
    console.log('No duplicate books found. Nothing to do.');
    return;
  }

  console.log(
    apply
      ? `Merging ${groups.length} duplicate group(s)...`
      : `Dry run: found ${groups.length} duplicate group(s). Nothing will change. Run with --apply to merge them.`,
  );

  let mergedGroups = 0;
  let removedRows = 0;

  for (const group of groups) {
    const keeper = group[0];
    const duplicates = group.slice(1);

    const totalCopies = group.reduce((sum, book) => sum + book.totalCopies, 0);
    const availableRaw = group.reduce(
      (sum, book) => sum + Math.max(0, book.availableCopies),
      0,
    );
    // Available copies can never be more than all copies.
    const availableCopies = Math.min(availableRaw, totalCopies);

    const duplicateIds = duplicates.map((book) => book.id);

    const [borrowCount, keeperReviews, duplicateReviews] = await Promise.all([
      prisma.borrowRequest.count({
        where: { bookId: { in: duplicateIds } },
      }),
      prisma.review.findMany({
        where: { bookId: keeper.id },
        select: { userId: true },
      }),
      prisma.review.findMany({
        where: { bookId: { in: duplicateIds } },
        select: { id: true, userId: true, bookId: true },
      }),
    ]);

    const keeperUserIds = new Set(keeperReviews.map((review) => review.userId));
    const reviewsToDelete = duplicateReviews.filter((review) =>
      keeperUserIds.has(review.userId),
    );
    const reviewsToMove = duplicateReviews.filter(
      (review) => !keeperUserIds.has(review.userId),
    );

    console.log('');
    console.log(
      `Book: "${keeper.title}" by ${keeper.author} (keep id ${keeper.id}, genre ${keeper.genreId})`,
    );
    console.log(`  Duplicate rows to remove: ${duplicateIds.join(', ')}`);
    console.log(
      `  Copies: total ${keeper.totalCopies} -> ${totalCopies}, available ${keeper.availableCopies} -> ${availableCopies}`,
    );
    console.log(
      `  Borrow requests to move: ${borrowCount}; reviews to move: ${reviewsToMove.length}; reviews to remove: ${reviewsToDelete.length}`,
    );

    if (!apply) {
      continue;
    }

    // All changes for this group happen together or not at all.
    await prisma.$transaction(async (tx) => {
      if (reviewsToDelete.length > 0) {
        await tx.review.deleteMany({
          where: { id: { in: reviewsToDelete.map((review) => review.id) } },
        });
      }
      if (reviewsToMove.length > 0) {
        await tx.review.updateMany({
          where: { bookId: { in: duplicateIds } },
          data: { bookId: keeper.id },
        });
      }
      await tx.borrowRequest.updateMany({
        where: { bookId: { in: duplicateIds } },
        data: { bookId: keeper.id },
      });
      await tx.book.update({
        where: { id: keeper.id },
        data: { totalCopies, availableCopies },
      });
      await tx.book.deleteMany({ where: { id: { in: duplicateIds } } });
    });

    mergedGroups += 1;
    removedRows += duplicateIds.length;
  }

  console.log('');
  if (apply) {
    console.log(
      `Done. Groups merged: ${mergedGroups}. Duplicate rows removed: ${removedRows}.`,
    );
  } else {
    console.log('Dry run finished. No data changed.');
  }
}

main()
  .catch((error) => {
    console.error('Deduplicate failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
