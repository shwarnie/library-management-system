import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ example: 'The Midnight Library' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Matt Haig' })
  @IsString()
  @IsNotEmpty()
  author!: string;

  @ApiProperty({ example: '9780525559474', minLength: 10, maxLength: 17 })
  @IsString()
  @Length(10, 17)
  isbn!: string;

  @ApiProperty({ example: 'A novel about the choices that make up a life.' })
  @IsString()
  description!: string;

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

  @ApiProperty({ minimum: 1, example: 5 })
  @IsInt()
  @Min(1)
  totalCopies!: number;

  @ApiProperty({ minimum: 1, example: 2 })
  @IsInt()
  @Min(1)
  genreId!: number;
}