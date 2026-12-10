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
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { BookReviewsResponseDto, ReviewResponseDto } from './dto/review-response.dto.js';
import { ReviewsService } from './reviews.service.js';

interface AuthenticatedRequest {
  user: { userId: number };
}

@Controller('books/:bookId/reviews')
@ApiTags('Book reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'List reviews and average rating for a book' })
  @ApiOkResponse({
    description: 'Review list with average rating and review count.',
    type: BookReviewsResponseDto,
  })
  findForBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findForBook(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Review a book' })
  @ApiCreatedResponse({
    description: 'Created review with the reviewer’s public profile.',
    type: ReviewResponseDto,
  })
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateReviewDto,
  ) {
    return this.reviewsService.create(bookId, request.user.userId, data);
  }

  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Edit your review of a book' })
  @ApiOkResponse({
    description: 'Updated review with the reviewer’s public profile.',
    type: ReviewResponseDto,
  })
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
