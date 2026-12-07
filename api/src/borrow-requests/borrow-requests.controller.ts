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
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

interface AuthenticatedRequest {
  user: { userId: number };
}

@Controller()
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post('borrow-requests')
  @UseGuards(JwtAuthGuard)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() data: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(request.user.userId, data);
  }

  @Get('admin/borrow-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAllForAdmin() {
    return this.borrowRequestsService.findAllForAdmin();
  }

  @Get('borrow-requests/my')
  @UseGuards(JwtAuthGuard)
  findForUser(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.findForUser(request.user.userId);
  }

  @Patch('borrow-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, data);
  }
}
