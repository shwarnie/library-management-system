import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuditService } from '../audit/audit.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminBookingQueryDto } from './dto/admin-booking-query.dto.js';
import { BookingResponseDto, StudySpaceResponseDto } from './dto/booking-response.dto.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { BookingsService } from './bookings.service.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
  ip?: string;
}

@Controller()
@ApiTags('Study spaces and bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly audit: AuditService,
  ) {}

  @Get('spaces')
  @ApiOperation({ summary: 'List available study spaces' })
  @ApiOkResponse({
    description: 'Study spaces with name, description, and capacity.',
    type: [StudySpaceResponseDto],
  })
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Book a study space' })
  @ApiCreatedResponse({
    description: 'Created booking with its study space.',
    type: BookingResponseDto,
  })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateBookingDto,
  ) {
    return this.bookingsService.create(request.user.userId, data);
  }

  @Get('admin/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List bookings with optional filters (librarian only)' })
  @ApiQuery({ name: 'date', required: false, type: String, format: 'date' })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiOkResponse({
    description: 'Bookings with associated patron and study-space details.',
    type: [BookingResponseDto],
  })
  findAllForAdmin(@Query() filters: AdminBookingQueryDto) {
    return this.bookingsService.findAllForAdmin(filters);
  }

  @Patch('admin/bookings/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a booking status (librarian only)' })
  @ApiOkResponse({
    description: 'Updated booking with associated patron and study-space details.',
    type: BookingResponseDto,
  })
  async updateStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBookingDto,
  ) {
    const updated = await this.bookingsService.updateStatus(id, data);
    await this.audit.record(request.user, {
      action: 'booking.updateStatus',
      entity: 'Booking',
      entityId: id,
      metadata: { status: data.status },
      ipAddress: request.ip,
    });
    return updated;
  }
}
