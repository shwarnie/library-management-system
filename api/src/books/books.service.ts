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

  async create(data: CreateBookDto) {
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

    return this.prisma.book.create({
      data: createData,
      include: { genre: true },
    });
  }

  async update(id: number, data: UpdateBookDto) {
    const existing = await this.findOne(id);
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

    return this.prisma.book.update({
      where: { id },
      data: updateData,
      include: { genre: true },
    });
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
