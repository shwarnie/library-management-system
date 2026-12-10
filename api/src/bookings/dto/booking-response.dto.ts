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

  @ApiProperty({ enum: BookingStatus })
  status!: BookingStatus;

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

  @ApiProperty()
  capacity!: number;
}
