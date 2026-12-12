import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class UpdateBookDto {
  @ApiPropertyOptional({ example: 'The Midnight Library' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({ example: 'Matt Haig' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  author?: string;

  @ApiPropertyOptional({ example: '9780525559474', minLength: 10, maxLength: 17 })
  @IsOptional()
  @IsString()
  @Length(10, 17)
  isbn?: string;

  @ApiPropertyOptional({ example: 'A novel about the choices that make up a life.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/book-cover.jpg' })
  @IsOptional()
  @IsString()
  coverImage?: string;

  @ApiPropertyOptional({ example: 'manual' })
  @IsOptional()
  @IsString()
  coverSource?: string;

  @ApiPropertyOptional({ example: 'A concise summary.' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ example: 'Penguin' })
  @IsOptional()
  @IsString()
  publisher?: string;

  @ApiPropertyOptional({ example: 2020 })
  @IsOptional()
  @IsInt()
  publishedYear?: number;

  @ApiPropertyOptional({ example: 320 })
  @IsOptional()
  @IsInt()
  @Min(1)
  pageCount?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  digitalAvailable?: boolean;

  @ApiPropertyOptional({ example: 'https://example.com/book.pdf' })
  @IsOptional()
  @IsString()
  digitalFileReference?: string;

  @ApiPropertyOptional({ example: 'PDF' })
  @IsOptional()
  @IsString()
  digitalFormat?: string;

  @ApiPropertyOptional({ minimum: 0, example: 5 })
  @IsOptional()
  @IsInt()
  @Min(0)
  totalCopies?: number;

  @ApiPropertyOptional({ minimum: 1, example: 2 })
  @IsOptional()
  @IsInt()
  @Min(1)
  genreId?: number;
}