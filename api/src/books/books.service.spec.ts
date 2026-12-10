import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

function createPrismaMock() {
  return {
    book: {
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
