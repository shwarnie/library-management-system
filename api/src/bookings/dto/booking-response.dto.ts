import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '@prisma/client';

export class BookingSpaceResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  capacity?: number;
}

export class BookingUserResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty({ format: 'email' })
  email!: string;
}

export class BookingResponseDto {
  @ApiProperty()
  id!: number;

  @ApiPropertyOptional({ nullable: true })
  reference?: string | null;

  @ApiProperty()
  userId!: number;

  @ApiProperty()
  spaceId!: number;

  @ApiProperty({ format: 'date' })
  date!: string;

  @ApiProperty({ description: 'Start time in 24-hour HH:MM format.' })
  startTime!: string;

  @ApiProperty({ description: 'End time in 24-hour HH:MM format.' })
  endTime!: string;

  @ApiProperty()
  occupants!: number;

  @ApiProperty({ enum: BookingStatus })
  status!: BookingStatus;

  @ApiPropertyOptional({ nullable: true })
  cancelReason?: string | null;

  @ApiPropertyOptional({ nullable: true, format: 'date-time' })
  cancelledAt?: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiPropertyOptional({ type: () => BookingSpaceResponseDto })
  space?: BookingSpaceResponseDto;

  @ApiPropertyOptional({ type: () => BookingUserResponseDto })
  user?: BookingUserResponseDto;
}

export class StudySpaceResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ nullable: true })
  type?: string | null;

  @ApiPropertyOptional({ nullable: true })
  location?: string | null;

  @ApiPropertyOptional({ nullable: true })
  floor?: string | null;

  @ApiProperty()
  capacity!: number;

  @ApiProperty({ type: [String] })
  facilities!: string[];

  @ApiPropertyOptional({ nullable: true })
  imageUrl?: string | null;

  @ApiPropertyOptional({ nullable: true })
  openingTime?: string | null;

  @ApiPropertyOptional({ nullable: true })
  closingTime?: string | null;

  @ApiPropertyOptional({ nullable: true })
  maxBookingMinutes?: number | null;

  @ApiProperty()
  isActive!: boolean;
}
