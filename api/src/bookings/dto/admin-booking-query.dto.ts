import { BookingStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, Matches } from 'class-validator';

export class AdminBookingQueryDto {
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;

  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
