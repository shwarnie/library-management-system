import { ApiProperty } from '@nestjs/swagger';
import { BorrowStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateBorrowRequestDto {
  @ApiProperty({ enum: BorrowStatus, example: BorrowStatus.APPROVED })
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;
}
