import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @ApiPropertyOptional({
    description: 'Request a single book. Use bookIds to request multiple.',
    minimum: 1,
    example: 12,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  bookId?: number;

  @ApiPropertyOptional({
    description: 'Unique book IDs to request together.',
    type: [Number],
    minItems: 1,
    uniqueItems: true,
    example: [12, 14],
  })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds?: number[];
}
