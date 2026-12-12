import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AuditService } from '../audit/audit.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { BorrowRequestResponseDto } from './dto/borrow-request-response.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
  ip?: string;
}

@Controller()
@ApiTags('Borrow requests')
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
    private readonly audit: AuditService,
  ) {}

  @Post('borrow-requests')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Request to borrow one or more books' })
  @ApiCreatedResponse({
    description: 'Created borrowing request records.',
    type: [BorrowRequestResponseDto],
  })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(request.user.userId, data);
  }

  @Get('admin/borrow-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List all borrowing requests (librarian only)' })
  @ApiOkResponse({
    description: 'Borrowing requests with associated patron details.',
    type: [BorrowRequestResponseDto],
  })
  findAllForAdmin() {
    return this.borrowRequestsService.findAllForAdmin();
  }

  @Get('borrow-requests/my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'List the current patron’s borrowing requests' })
  @ApiOkResponse({
    description: 'Borrowing requests for the authenticated patron.',
    type: [BorrowRequestResponseDto],
  })
  findForUser(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.findForUser(request.user.userId);
  }

  @Post('borrow-requests/refresh-overdue')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Refresh overdue fines for the current patron' })
  refreshMyOverdue(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.refreshOverdueForUser(request.user.userId);
  }

  @Post('admin/borrow-requests/refresh-overdue')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Refresh overdue fines for all patrons (librarian)' })
  refreshAllOverdue() {
    return this.borrowRequestsService.refreshOverdueAll();
  }

  @Patch('borrow-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Change a borrowing request status (librarian only)' })
  @ApiOkResponse({
    description: 'Updated borrowing request record.',
    type: BorrowRequestResponseDto,
  })
  async updateStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBorrowRequestDto,
  ) {
    const updated = await this.borrowRequestsService.updateStatus(id, data);
    await this.audit.record(request.user, {
      action: 'borrowRequest.updateStatus',
      entity: 'BorrowRequest',
      entityId: id,
      metadata: { status: data.status },
      ipAddress: request.ip,
    });
    return updated;
  }
}
