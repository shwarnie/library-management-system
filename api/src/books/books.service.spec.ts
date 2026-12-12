import { Logger, NotFoundException } from '@nestjs/common';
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
      findUnique: vi.fn(),
      findMany: vi.fn(),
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
