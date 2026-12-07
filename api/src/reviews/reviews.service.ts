import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) {
    return 0;
  }
  return Number(
    (
      ratings.reduce((total, rating) => total + rating, 0) / ratings.length
    ).toFixed(1),
  );
}

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForBook(bookId: number) {
    await this.ensureBookExists(bookId);

    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
    const averageRating = calculateAverageRating(
      reviews.map((review) => review.rating),
    );

    return {
      averageRating: Number(averageRating.toFixed(1)),
      reviewCount: reviews.length,
      reviews,
    };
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

  async update(
    bookId: number,
    reviewId: number,
    userId: number,
    data: CreateReviewDto,
  ) {
    await this.ensureBookExists(bookId);
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      select: { id: true, bookId: true, userId: true },
    });

    if (!review || review.bookId !== bookId) {
      throw new NotFoundException('Review not found');
    }
    if (review.userId !== userId) {
      throw new ForbiddenException('You can only edit your own review.');
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data,
      include: { user: { select: { id: true, name: true } } },
    });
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
