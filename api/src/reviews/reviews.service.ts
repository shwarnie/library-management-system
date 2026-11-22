import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForBook(bookId: number) {
    await this.ensureBookExists(bookId);

    return this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async create(bookId: number, userId: number, data: CreateReviewDto) {
    await this.ensureBookExists(bookId);

    try {
      return await this.prisma.review.create({
        data: { ...data, bookId, userId },
        include: { user: { select: { id: true, name: true } } },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You have already reviewed this book.',
        );
      }

      throw error;
    }
  }

  private async ensureBookExists(bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found`);
    }
  }
}
