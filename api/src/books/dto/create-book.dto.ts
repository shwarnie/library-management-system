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

  @ApiProperty({ minimum: 1, example: 5 })
  @IsInt()
  @Min(1)
  totalCopies!: number;

  @ApiProperty({ minimum: 1, example: 2 })
  @IsInt()
  @Min(1)
  genreId!: number;
}