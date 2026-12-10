import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BorrowStatus } from '@prisma/client';

export class BorrowRequestUserResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional({ format: 'email' })
  email?: string;
}

export class BorrowRequestResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  bookId!: number;

  @ApiProperty()
  bookTitle!: string;

  @ApiProperty()
  bookAuthor!: string;

  @ApiProperty({ enum: BorrowStatus })
  status!: BorrowStatus;

  @ApiProperty({ format: 'date-time' })
  requestDate!: string;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  dueDate?: string | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  returnDate?: string | null;

  @ApiProperty()
  fineAmount!: number;

  @ApiPropertyOptional({ type: () => BorrowRequestUserResponseDto })
  user?: BorrowRequestUserResponseDto;
}
