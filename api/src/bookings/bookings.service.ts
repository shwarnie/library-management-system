import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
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

function minutesBetween(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return eh * 60 + em - (sh * 60 + sm);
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

function makeReference(): string {
  const now = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `BK-${now}-${rand}`;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        location: true,
        floor: true,
        capacity: true,
        facilities: true,
        imageUrl: true,
        openingTime: true,
        closingTime: true,
        maxBookingMinutes: true,
        isActive: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findAvailableSpaces(query: {
    date: string;
    startTime: string;
    endTime: string;
    occupants: number;
    type?: string;
    noPreference?: boolean;
  }) {
    assertValidTimeRange(query.startTime, query.endTime);
    const date = dateOnly(query.date);
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    if (query.date < todayStr) {
      throw new BadRequestException('Cannot book a date in the past.');
    }

    const duration = minutesBetween(query.startTime, query.endTime);
    if (duration <= 0) {
      throw new BadRequestException('endTime must be later than startTime.');
    }

    const spaces = await this.prisma.space.findMany({
      where: {
        isActive: true,
        ...(query.type && !query.noPreference ? { type: query.type } : {}),
        capacity: { gte: query.occupants },
      },
      orderBy: { name: 'asc' },
    });

    const available: any[] = [];
    for (const space of spaces) {
      // opening hours check
      if (space.openingTime && query.startTime < space.openingTime) continue;
      if (space.closingTime && query.endTime > space.closingTime) continue;
      if (space.maxBookingMinutes && duration > space.maxBookingMinutes) continue;

      // maintenance check
      const maintenance = await this.prisma.spaceMaintenance.findFirst({
        where: {
          spaceId: space.id,
          startDate: { lte: date },
          endDate: { gte: date },
        },
      });
      if (maintenance) continue;

      // conflict check
      const conflict = await this.prisma.booking.findFirst({
        where: {
          spaceId: space.id,
          date,
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
          startTime: { lt: timeOnly(query.endTime) },
          endTime: { gt: timeOnly(query.startTime) },
        },
        select: { id: true },
      });
      if (conflict) continue;

      available.push(space);
    }

    return available;
  }

  async create(userId: number, data: CreateBookingDto & { occupants?: number }) {
    assertValidTimeRange(data.startTime, data.endTime);
    const date = dateOnly(data.date);
    const startTime = timeOnly(data.startTime);
    const endTime = timeOnly(data.endTime);
    const occupants = data.occupants && data.occupants > 0 ? data.occupants : 1;

    // past date check
    const todayStr = new Date().toISOString().slice(0, 10);
    if (data.date < todayStr) {
      throw new BadRequestException('Cannot book a date in the past.');
    }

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
              occupants,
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
    occupants: number,
  ) {
    const space = await transaction.space.findUnique({
      where: { id: spaceId },
      select: {
        id: true,
        isActive: true,
        capacity: true,
        openingTime: true,
        closingTime: true,
        maxBookingMinutes: true,
      },
    });
    if (!space) {
      throw new NotFoundException(`Space with ID ${spaceId} not found`);
    }
    if (!space.isActive) {
      throw new BadRequestException('This space is not available for booking.');
    }
    if (occupants > space.capacity) {
      throw new BadRequestException('Number of occupants exceeds space capacity.');
    }

    // opening hours
    const startStr = startTime.toISOString().slice(11, 16);
    const endStr = endTime.toISOString().slice(11, 16);
    if (space.openingTime && startStr < space.openingTime) {
      throw new BadRequestException('Start time is before opening hours.');
    }
    if (space.closingTime && endStr > space.closingTime) {
      throw new BadRequestException('End time is after closing hours.');
    }
    const duration = (endTime.getTime() - startTime.getTime()) / 60000;
    if (space.maxBookingMinutes && duration > space.maxBookingMinutes) {
      throw new BadRequestException('Booking duration exceeds the allowed limit.');
    }

    // maintenance check
    const maintenance = await transaction.spaceMaintenance.findFirst({
      where: {
        spaceId,
        startDate: { lte: date },
        endDate: { gte: date },
      },
      select: { id: true },
    });
    if (maintenance) {
      throw new BadRequestException('This space is under maintenance during that period.');
    }

    // duplicate reservation check (same user, same space, same time)
    const duplicate = await transaction.booking.findFirst({
      where: {
        userId,
        spaceId,
        date,
        startTime,
        endTime,
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException('You already have a reservation for this space and time.');
    }

    const conflict = await transaction.booking.findFirst({
      where: {
        spaceId,
        date,
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: { id: true },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    // generate unique reference
    let reference = makeReference();
    for (let i = 0; i < 5; i += 1) {
      const exists = await transaction.booking.findUnique({ where: { reference } });
      if (!exists) break;
      reference = makeReference();
    }

    return transaction.booking.create({
      data: {
        reference,
        userId,
        spaceId,
        date,
        startTime,
        endTime,
        occupants,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
            floor: true,
            type: true,
          },
        },
      },
    });
  }

  findForUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      include: {
        space: {
          select: {
            id: true,
            name: true,
            location: true,
            floor: true,
            type: true,
            capacity: true,
          },
        },
      },
    });
  }

  async cancel(userId: number, bookingId: number, reason?: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException(`Booking ${bookingId} not found`);
    if (booking.userId !== userId) throw new ForbiddenException('You cannot cancel this booking.');
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('This booking is already cancelled.');
    }
    // completed is derived from date; no separate status
    return this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: reason || 'Cancelled by patron',
      },
      include: { space: { select: { id: true, name: true, location: true } } },
    });
  }

  async reschedule(
    userId: number,
    bookingId: number,
    data: { date: string; startTime: string; endTime: string; occupants?: number },
  ) {
    const original = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!original) throw new NotFoundException(`Booking ${bookingId} not found`);
    if (original.userId !== userId) throw new ForbiddenException('You cannot reschedule this booking.');
    if (original.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Cancelled bookings cannot be rescheduled.');
    }

    assertValidTimeRange(data.startTime, data.endTime);
    const occupants = data.occupants && data.occupants > 0 ? data.occupants : original.occupants;

    // create new booking first
    const newBooking = await this.create(userId, {
      spaceId: original.spaceId,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      occupants,
    } as any);

    // if successful, cancel original
    await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: `Rescheduled to booking ${newBooking.reference || newBooking.id}`,
        rescheduledFromId: newBooking.id,
      },
    });

    return newBooking;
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
        space: { select: { id: true, name: true, capacity: true, location: true, type: true } },
      },
    });
  }

  async updateStatus(id: number, data: UpdateBookingDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: data.status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: { select: { id: true, name: true, capacity: true, location: true, type: true } },
      },
    });
    return updated;
  }

  // maintenance helpers for librarians
  addMaintenance(data: {
    spaceId: number;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    reason?: string;
  }) {
    return this.prisma.spaceMaintenance.create({
      data: {
        spaceId: data.spaceId,
        startDate: dateOnly(data.startDate),
        endDate: dateOnly(data.endDate),
        startTime: data.startTime,
        endTime: data.endTime,
        reason: data.reason,
      },
    });
  }

  listMaintenance(spaceId?: number) {
    return this.prisma.spaceMaintenance.findMany({
      where: spaceId ? { spaceId } : {},
      orderBy: [{ startDate: 'asc' }],
    });
  }

  findAllSpacesAdmin() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async findSpace(id: number) {
    const space = await this.prisma.space.findUnique({ where: { id } });
    if (!space) throw new NotFoundException(`Space with ID ${id} not found`);
    return space;
  }

  async createSpace(data: any) {
    return this.prisma.space.create({ data });
  }

  async updateSpace(id: number, data: any) {
    await this.findSpace(id);
    return this.prisma.space.update({ where: { id }, data });
  }

  async setSpaceActive(id: number, isActive: boolean) {
    await this.findSpace(id);
    return this.prisma.space.update({ where: { id }, data: { isActive } });
  }
}
