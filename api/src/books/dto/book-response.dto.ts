import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BookGenreResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;
}

export class BookReviewUserResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class BookReviewResponseDto {
  @ApiProperty()
  rating!: number;

  @ApiPropertyOptional({ nullable: true })
  id?: number;

  @ApiPropertyOptional({ nullable: true })
  comment?: string | null;

  @ApiPropertyOptional({ format: 'date-time' })
  createdAt?: string;

  @ApiPropertyOptional({ type: () => BookReviewUserResponseDto })
  user?: BookReviewUserResponseDto;
}

export class BookResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  author!: string;

  @ApiProperty()
  isbn!: string;

  @ApiProperty()
  description!: string;

  @ApiPropertyOptional({ nullable: true })
  coverImage?: string | null;

  @ApiProperty()
  totalCopies!: number;

  @ApiProperty()
  availableCopies!: number;

  @ApiProperty()
  genreId!: number;

  @ApiPropertyOptional({ type: () => BookGenreResponseDto })
  genre?: BookGenreResponseDto;

  @ApiPropertyOptional({ type: () => [BookReviewResponseDto] })
  reviews?: BookReviewResponseDto[];
}
