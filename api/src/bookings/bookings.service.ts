import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdminBookingQueryDto } from './dto/admin-booking-query.dto.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

function dateOnly(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException('date must be a valid calendar date.');
  }
  return date;
}

function timeOnly(value: string) {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

function assertValidTimeRange(startTime: string, endTime: string) {
  if (endTime <= startTime) {
    throw new BadRequestException('endTime must be later than startTime.');
  }
}

function isSerializationConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2034'
  );
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      select: { id: true, name: true, description: true, capacity: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(userId: number, data: CreateBookingDto) {
    assertValidTimeRange(data.startTime, data.endTime);
    const date = dateOnly(data.date);
    const startTime = timeOnly(data.startTime);
    const endTime = timeOnly(data.endTime);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.prisma.$transaction(
          (transaction) =>
            this.createInTransaction(
              transaction,
              userId,
              data.spaceId,
              date,
              startTime,
              endTime,
            ),
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (!isSerializationConflict(error)) {
          throw error;
        }
        if (attempt === 2) {
          throw new ConflictException(
            'The booking could not be confirmed due to concurrent changes. Please try again.',
          );
        }
      }
    }

    throw new ConflictException('The booking could not be confirmed. Please try again.');
  }

  private async createInTransaction(
    transaction: Prisma.TransactionClient,
    userId: number,
    spaceId: number,
    date: Date,
    startTime: Date,
    endTime: Date,
  ) {
    const space = await transaction.space.findUnique({
      where: { id: spaceId },
      select: { id: true },
    });
    if (!space) {
      throw new NotFoundException(`Space with ID ${spaceId} not found`);
    }

    const conflict = await transaction.booking.findFirst({
      where: {
        spaceId,
        date,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: { id: true },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return transaction.booking.create({
      data: { userId, spaceId, date, startTime, endTime },
      include: {
        space: { select: { id: true, name: true } },
      },
    });
  }

  findAllForAdmin(filters: AdminBookingQueryDto) {
    return this.prisma.booking.findMany({
      where: {
        ...(filters.date ? { date: dateOnly(filters.date) } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: { select: { id: true, name: true, capacity: true } },
      },
    });
  }

  async updateStatus(id: number, data: UpdateBookingDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: data.status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: { select: { id: true, name: true, capacity: true } },
      },
    });
  }
}
