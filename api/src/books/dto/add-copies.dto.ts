import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

/** Extra physical copies to add to a book that already exists. */
export class AddCopiesDto {
  @ApiProperty({
    example: 5,
    minimum: 1,
    maximum: 1000,
    description: 'How many new copies to add to the existing book.',
  })
  @IsInt()
  @Min(1)
  @Max(1000)
  copies!: number;
}
