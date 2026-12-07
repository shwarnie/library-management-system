import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { ReviewsService } from './reviews.service.js';

interface AuthenticatedRequest {
  user: { userId: number };
}

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findForBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findForBook(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateReviewDto,
  ) {
    return this.reviewsService.create(bookId, request.user.userId, data);
  }

  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateReviewDto,
  ) {
    return this.reviewsService.update(
      bookId,
      reviewId,
      request.user.userId,
      data,
    );
  }
}
