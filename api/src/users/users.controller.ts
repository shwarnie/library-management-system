import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BookingStatus, BorrowStatus, Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProfileResponseDto } from './dto/profile-response.dto.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
}

@Controller('users')
@ApiTags('Users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @ApiOkResponse({ description: 'Public profile fields for the authenticated user.', type: ProfileResponseDto })
  async profile(@Req() request: AuthenticatedRequest) {
    const user = await this.prisma.user.findUnique({
      where: { id: request.user.userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  @Get('notifications')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List notifications for the authenticated user' })
  @ApiOkResponse({ description: 'Notifications.' })
  notifications(@Req() request: AuthenticatedRequest) {
    return this.prisma.notification.findMany({
      where: { userId: request.user.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @Patch('notifications/:id/read')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markNotificationRead(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification || notification.userId !== request.user.userId) {
      throw new NotFoundException('Notification not found');
    }
    return this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Patron dashboard summary' })
  async dashboard(@Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    const now = new Date();
    const soon = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const today = new Date(now.toISOString().slice(0, 10) + 'T00:00:00.000Z');

    // refresh overdue fines for this user
    const overdueActive = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        status: { in: [BorrowStatus.BORROWED, BorrowStatus.OVERDUE] },
        dueDate: { not: null, lt: now },
      },
    });
    for (const r of overdueActive) {
      if (!r.dueDate) continue;
      const daysLate = Math.max(
        0,
        Math.ceil((now.getTime() - r.dueDate.getTime()) / (1000 * 60 * 60 * 24)),
      );
      await this.prisma.borrowRequest.update({
        where: { id: r.id },
        data: {
          status: BorrowStatus.OVERDUE,
          fineAmount: daysLate * 10,
        },
      });
    }

    const [
      borrowed,
      pendingRequests,
      approvedRequests,
      returned,
      overdue,
      dueSoon,
      confirmedBookings,
      upcomingBookings,
      cancelledBookings,
      fines,
    ] = await Promise.all([
      this.prisma.borrowRequest.count({ where: { userId, status: BorrowStatus.BORROWED } }),
      this.prisma.borrowRequest.count({ where: { userId, status: BorrowStatus.REQUESTED } }),
      this.prisma.borrowRequest.count({ where: { userId, status: BorrowStatus.APPROVED } }),
      this.prisma.borrowRequest.count({ where: { userId, status: BorrowStatus.RETURNED } }),
      this.prisma.borrowRequest.count({ where: { userId, status: BorrowStatus.OVERDUE } }),
      this.prisma.borrowRequest.count({
        where: {
          userId,
          status: { in: [BorrowStatus.BORROWED, BorrowStatus.OVERDUE] },
          dueDate: { gte: now, lte: soon },
        },
      }),
      this.prisma.booking.count({ where: { userId, status: BookingStatus.CONFIRMED } }),
      this.prisma.booking.count({ where: { userId, status: BookingStatus.CONFIRMED, date: { gte: today } } }),
      this.prisma.booking.count({ where: { userId, status: BookingStatus.CANCELLED } }),
      this.prisma.borrowRequest.findMany({
        where: { userId, fineAmount: { gt: 0 } },
        select: { fineAmount: true },
      }),
    ]);

    const outstandingFines = fines.reduce((sum, f) => sum + (f.fineAmount || 0), 0);

    return {
      currentlyBorrowedBooks: borrowed,
      pendingBorrowRequests: pendingRequests,
      approvedBorrowRequests: approvedRequests,
      booksDueSoon: dueSoon,
      overdueBooks: overdue,
      returnedBooks: returned,
      confirmedSpaceBookings: confirmedBookings,
      upcomingReservations: upcomingBookings,
      cancelledReservations: cancelledBookings,
      outstandingFines,
      totalFines: outstandingFines,
      totalFinesPaid: 0,
      readingListBooks: 0,
    };
  }
}