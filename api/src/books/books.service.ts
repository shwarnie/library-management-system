import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { findCoverUrl } from './cover-lookup.js';
import { BookForDuplicateCheck, findDuplicateBook } from './duplicate.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

const RECOMMENDATION_LIMIT = 4;

@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll({
    genreId,
    search,
    page = 1,
    limit = 10,
    digital,
  }: {
    genreId?: number;
    search?: string;
    page?: number;
    limit?: number;
    digital?: boolean;
  } = {}) {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException('page must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('limit must be between 1 and 100');
    }

    const where: Prisma.BookWhereInput = {};
    if (genreId !== undefined) {
      where.genreId = genreId;
    }
    if (digital !== undefined) {
      where.digitalAvailable = digital;
    }
    if (search?.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { author: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    return this.prisma.book.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        genre: true,
        reviews: { select: { rating: true } },
      },
    });
  }

  async findRecommendations(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      select: { id: true, genreId: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return this.prisma.book.findMany({
      where: {
        genreId: book.genreId,
        id: { not: book.id },
      },
      take: RECOMMENDATION_LIMIT,
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
      include: {
        genre: true,
        reviews: { select: { rating: true } },
      },
    });
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  /**
   * Find a book that is already in the catalog: the same ISBN (with or
   * without hyphens), or the same title and author, in any category.
   * Returns null when the book is new. The librarian uses this before
   * saving, to know the book exists and how many copies it already has.
   */
  async findDuplicate(candidate: {
    title?: string;
    author?: string;
    isbn?: string;
    excludeId?: number;
  }) {
    const title = candidate.title?.trim() ?? '';
    const author = candidate.author?.trim() ?? '';
    const isbn = candidate.isbn?.trim() ?? '';

    if (!isbn && !(title && author)) {
      throw new BadRequestException(
        'Send an isbn, or a title and an author, to check for a duplicate book.',
      );
    }

    const books = (await this.prisma.book.findMany({
      select: {
        id: true,
        title: true,
        author: true,
        isbn: true,
        genreId: true,
        totalCopies: true,
        availableCopies: true,
      },
    })) as BookForDuplicateCheck[];

    const found = findDuplicateBook(
      books,
      { title, author, isbn },
      candidate.excludeId,
    );
    if (!found) {
      return null;
    }

    const book = await this.prisma.book.findUnique({
      where: { id: found.book.id },
      include: { genre: true },
    });
    if (!book) {
      return null;
    }

    return {
      duplicate: true,
      reason: found.reason,
      message:
        'This book already exists in the catalog. Add the new copies to it instead of creating a second book.',
      book,
    };
  }

  /**
   * Refuse a create or update that would make a second row for a book that
   * already exists (possibly in another category). The 409 response carries
   * the existing book, its category and its copy counts, so the librarian
   * can add copies to that book instead.
   */
  private async assertNotDuplicate(
    candidate: { title: string; author: string; isbn: string },
    excludeId?: number,
  ) {
    const duplicate = await this.findDuplicate({ ...candidate, excludeId });
    if (duplicate) {
      const { book } = duplicate;
      throw new ConflictException({
        statusCode: 409,
        error: 'Conflict',
        message: duplicate.message,
        duplicate: true,
        reason: duplicate.reason,
        existingBook: {
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          genreId: book.genreId,
          genre: book.genre,
          totalCopies: book.totalCopies,
          availableCopies: book.availableCopies,
        },
      });
    }
  }

  /**
   * Add physical copies to a book that already exists. This is what the
   * librarian does after a 409 duplicate response, instead of creating a
   * new book row for the same book.
   */
  async addCopies(id: number, copies: number) {
    await this.findOne(id);

    return this.prisma.book.update({
      where: { id },
      data: {
        totalCopies: { increment: copies },
        availableCopies: { increment: copies },
      },
      include: { genre: true },
    });
  }

  async create(data: CreateBookDto) {
    await this.assertNotDuplicate({
      title: data.title,
      author: data.author,
      isbn: data.isbn,
    });

    const createData = {
      ...data,
      availableCopies: data.totalCopies,
    };

    if (data.coverImage) {
      createData.coverSource = data.coverSource || 'manual';
    } else if (data.isbn) {
      try {
        const coverUrl = await findCoverUrl({
          isbn: data.isbn,
          title: data.title,
          author: data.author,
        });
        if (coverUrl) {
          createData.coverImage = coverUrl;
          createData.coverSource = coverUrl.includes('openlibrary.org')
            ? 'openlibrary'
            : 'google';
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Cover lookup failed for ISBN ${data.isbn}: ${message}`);
      }
    }

    try {
      return await this.prisma.book.create({
        data: createData,
        include: { genre: true },
      });
    } catch (error) {
      // A concurrent request saved the same ISBN first. Report the book
      // that now exists instead of a database error.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        await this.assertNotDuplicate({
          title: data.title,
          author: data.author,
          isbn: data.isbn,
        });
      }
      throw error;
    }
  }

  async update(id: number, data: UpdateBookDto) {
    const existing = await this.findOne(id);

    // Do not turn this book into a copy of a different existing book.
    await this.assertNotDuplicate(
      {
        title: data.title ?? existing.title,
        author: data.author ?? existing.author,
        isbn: data.isbn ?? existing.isbn,
      },
      id,
    );

    const updateData: Prisma.BookUncheckedUpdateInput = { ...data };
    if (data.totalCopies !== undefined && data.totalCopies !== existing.totalCopies) {
      const diff = data.totalCopies - existing.totalCopies;
      updateData.availableCopies = Math.max(0, existing.availableCopies + diff);
    }

    if (data.coverImage) {
      updateData.coverSource = data.coverSource || 'manual';
    } else if (existing.coverSource !== 'manual') {
      const isbn = data.isbn || existing.isbn;
      if (isbn) {
        try {
          const coverUrl = await findCoverUrl({
            isbn,
            title: data.title || existing.title,
            author: data.author || existing.author,
          });
          if (coverUrl) {
            updateData.coverImage = coverUrl;
            updateData.coverSource = coverUrl.includes('openlibrary.org')
              ? 'openlibrary'
              : 'google';
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          this.logger.warn(`Cover lookup failed for ISBN ${isbn}: ${message}`);
        }
      }
    }

    // Never overwrite a manually uploaded cover during automatic sync.
    if (existing.coverSource === 'manual' && !data.coverImage) {
      delete updateData.coverImage;
      delete updateData.coverSource;
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: updateData,
        include: { genre: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        await this.assertNotDuplicate(
          {
            title: data.title ?? existing.title,
            author: data.author ?? existing.author,
            isbn: data.isbn ?? existing.isbn,
          },
          id,
        );
      }
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    try {
      return await this.prisma.book.delete({
        where: { id },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'This book cannot be deleted because it has borrowing history.',
        );
      }

      throw error;
    }
  }
}
