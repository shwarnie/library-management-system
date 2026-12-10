import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewUserResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class ReviewResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({ minimum: 1, maximum: 5 })
  rating!: number;

  @ApiPropertyOptional({ nullable: true })
  comment?: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty()
  bookId!: number;

  @ApiProperty()
  userId!: number;

  @ApiPropertyOptional({ type: () => ReviewUserResponseDto })
  user?: ReviewUserResponseDto;
}

export class BookReviewsResponseDto {
  @ApiProperty()
  averageRating!: number;

  @ApiProperty()
  reviewCount!: number;

  @ApiProperty({ type: () => [ReviewResponseDto] })
  reviews!: ReviewResponseDto[];
}
