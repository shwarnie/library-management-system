import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

/**
 * Values a librarian is about to save. The librarian can check them before
 * saving, to know if the book already exists in another category.
 * Send `isbn`, or `title` and `author`, or all three.
 */
export class CheckDuplicateDto {
  @ApiPropertyOptional({ example: 'The Midnight Library' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'Matt Haig' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ example: '9780525559474', minLength: 10, maxLength: 17 })
  @IsOptional()
  @IsString()
  @Length(10, 17)
  isbn?: string;
}
