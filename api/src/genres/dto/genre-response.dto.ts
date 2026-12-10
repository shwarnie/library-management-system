import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenreBookResponseDto {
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
}

export class GenreResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiPropertyOptional({ type: () => [GenreBookResponseDto] })
  books?: GenreBookResponseDto[];

  @ApiPropertyOptional({
    type: 'object',
    properties: { books: { type: 'number', example: 8 } },
  })
  _count?: { books: number };
}
