import { ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { findCoverUrl } from './cover-lookup.js';
import { BooksService } from './books.service.js';

vi.mock('./cover-lookup.js', () => ({
  findCoverUrl: vi.fn(),
}));

function createPrismaMock() {
  return {
    book: {
      create: vi.fn(),
      delete: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
  };
}

describe('BooksService.findRecommendations', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: BooksService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new BooksService(prisma as unknown as PrismaService);
  });

  it('looks up other books in the same genre', async () => {
    prisma.book.findUnique.mockResolvedValue({ id: 7, genreId: 3 });
    prisma.book.findMany.mockResolvedValue([]);

    await service.findRecommendations(7);

    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { genreId: 3, id: { not: 7 } },
      }),
    );
  });

  it('excludes the currently viewed book', async () => {
    prisma.book.findUnique.mockResolvedValue({ id: 7, genreId: 3 });
    prisma.book.findMany.mockResolvedValue([]);

    await service.findRecommendations(7);

    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: { not: 7 } }),
      }),
    );
  });

  it('asks for at most four recommendations', async () => {
    const recommendations = Array.from({ length: 4 }, (_, index) => ({
      id: index + 1,
      title: `Book ${index + 1}`,
      genreId: 3,
    }));
    prisma.book.findUnique.mockResolvedValue({ id: 7, genreId: 3 });
    prisma.book.findMany.mockResolvedValue(recommendations);

    const result = await service.findRecommendations(7);

    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 4 }),
    );
    expect(result).toHaveLength(4);
  });

  it('returns an empty list when the genre has no other books', async () => {
    prisma.book.findUnique.mockResolvedValue({ id: 7, genreId: 3 });
    prisma.book.findMany.mockResolvedValue([]);

    await expect(service.findRecommendations(7)).resolves.toEqual([]);
  });

  it('throws a 404 for an unknown book id', async () => {
    prisma.book.findUnique.mockResolvedValue(null);

    await expect(service.findRecommendations(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.book.findMany).not.toHaveBeenCalled();
  });
});

describe('BooksService.create', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: BooksService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new BooksService(prisma as unknown as PrismaService);
    prisma.book.findMany.mockResolvedValue([]);
    vi.mocked(findCoverUrl).mockReset();
  });

  it('fills in a missing cover image using the ISBN', async () => {
    const data = {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '9780385474542',
      description: '',
      totalCopies: 3,
      genreId: 1,
    };
    vi.mocked(findCoverUrl).mockResolvedValue('https://covers.example/book.jpg');
    prisma.book.create.mockResolvedValue({ ...data, id: 1 });

    await service.create(data);

    expect(findCoverUrl).toHaveBeenCalledWith({
      isbn: data.isbn,
      title: data.title,
      author: data.author,
    });
    expect(prisma.book.create).toHaveBeenCalledWith({
      data: {
        ...data,
        coverImage: 'https://covers.example/book.jpg',
        coverSource: 'google',
        availableCopies: data.totalCopies,
      },
      include: { genre: true },
    });
  });

  it('creates a book when cover lookup has no result', async () => {
    const data = {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '9780385474542',
      description: '',
      totalCopies: 3,
      genreId: 1,
    };
    vi.mocked(findCoverUrl).mockResolvedValue(null);
    prisma.book.create.mockResolvedValue({ ...data, id: 1 });

    await expect(service.create(data)).resolves.toMatchObject({ id: 1 });
    expect(prisma.book.create).toHaveBeenCalledWith({
      data: { ...data, availableCopies: data.totalCopies },
      include: { genre: true },
    });
  });

  it('creates a book when cover lookup rejects unexpectedly', async () => {
    const data = {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '9780385474542',
      description: '',
      totalCopies: 3,
      genreId: 1,
    };
    vi.mocked(findCoverUrl).mockRejectedValue(new Error('Provider unavailable'));
    prisma.book.create.mockResolvedValue({ ...data, id: 1 });
    const warning = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});

    try {
      await expect(service.create(data)).resolves.toMatchObject({ id: 1 });
      expect(warning).toHaveBeenCalledWith(
        expect.stringContaining('Cover lookup failed for ISBN 9780385474542'),
      );
    } finally {
      warning.mockRestore();
    }
  });
});

describe('BooksService duplicates and copies', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: BooksService;

  const existingBook = {
    id: 5,
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    isbn: '9780385474542',
    genreId: 1,
    totalCopies: 12,
    availableCopies: 10,
    genre: { id: 1, name: 'Fiction', slug: 'fiction' },
  };

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new BooksService(prisma as unknown as PrismaService);
    vi.mocked(findCoverUrl).mockReset();
    vi.mocked(findCoverUrl).mockResolvedValue(null);
  });

  function catalogWithExisting() {
    prisma.book.findMany.mockResolvedValue([
      {
        id: existingBook.id,
        title: existingBook.title,
        author: existingBook.author,
        isbn: existingBook.isbn,
        genreId: existingBook.genreId,
        totalCopies: existingBook.totalCopies,
        availableCopies: existingBook.availableCopies,
      },
    ]);
    prisma.book.findUnique.mockResolvedValue(existingBook);
  }

  it('rejects a create with the same ISBN in different formatting and returns the existing book', async () => {
    catalogWithExisting();
    const data = {
      title: 'Things Fall Apart (another copy)',
      author: 'Someone Else',
      isbn: '978-0385-474542',
      description: '',
      totalCopies: 2,
      genreId: 9,
    };

    let thrown: unknown;
    try {
      await service.create(data);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(ConflictException);
    const response = (thrown as ConflictException).getResponse() as any;
    expect(response.duplicate).toBe(true);
    expect(response.reason).toBe('isbn');
    expect(response.existingBook).toMatchObject({
      id: 5,
      genreId: 1,
      totalCopies: 12,
      availableCopies: 10,
    });
    expect(prisma.book.create).not.toHaveBeenCalled();
    expect(findCoverUrl).not.toHaveBeenCalled();
  });

  it('rejects a create with the same title and author in a different category', async () => {
    catalogWithExisting();
    const data = {
      title: 'things fall apart!',
      author: 'CHINUA  ACHEBE',
      isbn: '9781111111111',
      description: '',
      totalCopies: 2,
      genreId: 9,
    };

    let thrown: unknown;
    try {
      await service.create(data);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(ConflictException);
    const response = (thrown as ConflictException).getResponse() as any;
    expect(response.reason).toBe('title-author');
    expect(response.existingBook.genreId).toBe(1);
    expect(prisma.book.create).not.toHaveBeenCalled();
  });

  it('allows the same title with a different author', async () => {
    catalogWithExisting();
    const data = {
      title: 'Things Fall Apart',
      author: 'Another Writer',
      isbn: '9782222222222',
      description: '',
      totalCopies: 2,
      genreId: 9,
    };
    prisma.book.create.mockResolvedValue({ ...data, id: 6, availableCopies: 2 });

    await expect(service.create(data)).resolves.toMatchObject({ id: 6 });
    expect(prisma.book.create).toHaveBeenCalledTimes(1);
  });

  it('finds a duplicate for the pre-save check and returns null for a new book', async () => {
    catalogWithExisting();
    const found = await service.findDuplicate({ isbn: '9780385474542' });
    expect(found).toMatchObject({ duplicate: true, reason: 'isbn' });
    expect((found as any).book.totalCopies).toBe(12);

    const missing = await service.findDuplicate({
      title: 'New Book',
      author: 'New Author',
      isbn: '9783333333333',
    });
    expect(missing).toBeNull();
  });

  it('does not flag a book as a duplicate of itself on update', async () => {
    catalogWithExisting();
    prisma.book.update.mockResolvedValue({ ...existingBook, description: 'Updated' });
    vi.mocked(findCoverUrl).mockResolvedValue(null);
    const data = { description: 'Updated' };

    await expect(service.update(existingBook.id, data)).resolves.toMatchObject({
      id: 5,
    });
    expect(prisma.book.update).toHaveBeenCalledTimes(1);
  });

  it('adds copies to an existing book by increasing both copy counts', async () => {
    prisma.book.findUnique.mockResolvedValue(existingBook);
    prisma.book.update.mockResolvedValue({
      ...existingBook,
      totalCopies: 17,
      availableCopies: 15,
    });

    await service.addCopies(existingBook.id, 5);

    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { id: existingBook.id },
      data: {
        totalCopies: { increment: 5 },
        availableCopies: { increment: 5 },
      },
      include: { genre: true },
    });
  });

  it('throws a 404 when adding copies to an unknown book', async () => {
    prisma.book.findUnique.mockResolvedValue(null);
    await expect(service.addCopies(999, 3)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.book.update).not.toHaveBeenCalled();
  });
});
