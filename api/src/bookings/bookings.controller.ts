import {
  Body,
  Controller,
  Delete,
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
import { CreateSpaceDto } from './dto/create-space.dto.js';
import { UpdateSpaceDto } from './dto/update-space.dto.js';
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
  @ApiOkResponse({ description: 'Study spaces.', type: [StudySpaceResponseDto] })
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  @Get('spaces/available')
  @ApiOperation({ summary: 'Find available study spaces for a time range' })
  @ApiQuery({ name: 'date', required: true, type: String })
  @ApiQuery({ name: 'startTime', required: true, type: String })
  @ApiQuery({ name: 'endTime', required: true, type: String })
  @ApiQuery({ name: 'occupants', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'noPreference', required: false, type: Boolean })
  findAvailable(
    @Query('date') date: string,
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
    @Query('occupants') occupants?: string,
    @Query('type') type?: string,
    @Query('noPreference') noPreference?: string,
  ) {
    return this.bookingsService.findAvailableSpaces({
      date,
      startTime,
      endTime,
      occupants: occupants ? Number(occupants) : 1,
      type,
      noPreference: noPreference === 'true',
    });
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Book a study space' })
  @ApiCreatedResponse({ description: 'Created booking.', type: BookingResponseDto })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateBookingDto,
  ) {
    return this.bookingsService.create(request.user.userId, data);
  }

  @Get('bookings/my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List my bookings' })
  @ApiOkResponse({ description: 'My bookings.', type: [BookingResponseDto] })
  myBookings(@Req() request: AuthenticatedRequest) {
    return this.bookingsService.findForUser(request.user.userId);
  }

  @Patch('bookings/:id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Cancel my booking' })
  cancel(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { reason?: string },
  ) {
    return this.bookingsService.cancel(request.user.userId, id, body?.reason);
  }

  @Patch('bookings/:id/reschedule')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Reschedule my booking' })
  reschedule(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { date: string; startTime: string; endTime: string; occupants?: number },
  ) {
    return this.bookingsService.reschedule(request.user.userId, id, body);
  }

  @Post('admin/spaces/maintenance')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Schedule space maintenance (librarian)' })
  addMaintenance(@Body() body: any) {
    return this.bookingsService.addMaintenance(body);
  }

  @Get('admin/spaces/maintenance')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List maintenance periods (librarian)' })
  @ApiQuery({ name: 'spaceId', required: false, type: Number })
  listMaintenance(@Query('spaceId') spaceId?: string) {
    return this.bookingsService.listMaintenance(spaceId ? Number(spaceId) : undefined);
  }

  @Get('admin/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List bookings with optional filters (librarian only)' })
  @ApiQuery({ name: 'date', required: false, type: String, format: 'date' })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiOkResponse({ description: 'Bookings.', type: [BookingResponseDto] })
  findAllForAdmin(@Query() filters: AdminBookingQueryDto) {
    return this.bookingsService.findAllForAdmin(filters);
  }

  @Patch('admin/bookings/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a booking status (librarian only)' })
  @ApiOkResponse({ description: 'Updated booking.', type: BookingResponseDto })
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

  @Get('admin/spaces')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List all study spaces (librarian)' })
  findAllSpaces() {
    return this.bookingsService.findAllSpacesAdmin();
  }

  @Get('admin/spaces/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Get a study space (librarian)' })
  findSpace(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findSpace(id);
  }

  @Post('admin/spaces')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Create a study space (librarian)' })
  async createSpace(
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateSpaceDto,
  ) {
    const created = await this.bookingsService.createSpace(data);
    await this.audit.record(request.user, {
      action: 'space.create',
      entity: 'Space',
      entityId: created.id,
      metadata: { name: created.name },
      ipAddress: request.ip,
    });
    return created;
  }

  @Patch('admin/spaces/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a study space (librarian)' })
  async updateSpace(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateSpaceDto,
  ) {
    const updated = await this.bookingsService.updateSpace(id, data);
    await this.audit.record(request.user, {
      action: 'space.update',
      entity: 'Space',
      entityId: id,
      metadata: data as any,
      ipAddress: request.ip,
    });
    return updated;
  }
}
