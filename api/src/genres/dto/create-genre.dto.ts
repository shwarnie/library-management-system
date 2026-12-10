import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateGenreDto {
  @ApiProperty({ example: 'Science Fiction' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Lowercase kebab-case identifier.', example: 'science-fiction', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be a kebab-case string (e.g., sci-fi or computer-science)',
  })
  slug!: string;
}