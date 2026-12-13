import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Query,
  DefaultValuePipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { AuditService } from '../audit/audit.service.js';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { AddCopiesDto } from './dto/add-copies.dto.js';
import { CheckDuplicateDto } from './dto/check-duplicate.dto.js';
import { BookResponseDto } from './dto/book-response.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
  ip?: string;
}

@Controller('books')
@ApiTags('Books')
export class BooksController {
  constructor(
    private readonly booksService: BooksService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List books with optional search and pagination' })
  @ApiQuery({ name: 'genreId', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 5, maximum: 100 })
  @ApiOkResponse({
    description: 'Book records with genre and review rating data.',
    type: [BookResponseDto],
  })
  findAll(
    @Query('genreId', new ParseIntPipe({ optional: true })) genreId?: number,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe('1'), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe('10'), ParseIntPipe) limit = 10,
    @Query('digital') digital?: string,
  ) {
    const digitalFilter =
      digital === 'true' ? true : digital === 'false' ? false : undefined;
    return this.booksService.findAll({
      genreId,
      search,
      page,
      limit,
      digital: digitalFilter,
    });
  }

  @Get('check-duplicate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary:
      'Check if a book already exists (librarian only). Call before saving, to warn the librarian and show the existing book and its copies.',
  })
  async checkDuplicate(@Query() query: CheckDuplicateDto) {
    return this.booksService.findDuplicate({
      title: query.title,
      author: query.author,
      isbn: query.isbn,
    });
  }

  @Get(':id/recommendations')
  @ApiOperation({
    summary: 'Get up to four other books from the same genre',
  })
  @ApiOkResponse({
    description:
      'Books from the same genre as the selected title, excluding that title.',
    type: [BookResponseDto],
  })
  findRecommendations(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findRecommendations(id);
  }

  @Get(':id')
  @ApiOkResponse({
    description: 'Book record with genre and review details.',
    type: BookResponseDto,
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Add a book (librarian only)' })
  @ApiCreatedResponse({
    description: 'Book created with its genre.',
    type: BookResponseDto,
  })
  async create(@Req() request: AuthenticatedRequest, @Body() data: CreateBookDto) {
    const book = await this.booksService.create(data);
    await this.audit.record(request.user, {
      action: 'book.create',
      entity: 'Book',
      entityId: book.id,
      metadata: { title: data.title, isbn: data.isbn },
      ipAddress: request.ip,
    });
    return book;
  }

  @Post(':id/copies')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary:
      'Add copies to a book that already exists (librarian only). Use this after a duplicate warning, instead of creating a second book.',
  })
  @ApiOkResponse({
    description: 'Book record with the copies added.',
    type: BookResponseDto,
  })
  async addCopies(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: AddCopiesDto,
  ) {
    const book = await this.booksService.addCopies(id, data.copies);
    await this.audit.record(request.user, {
      action: 'book.addCopies',
      entity: 'Book',
      entityId: id,
      metadata: { copiesAdded: data.copies, totalCopies: book.totalCopies },
      ipAddress: request.ip,
    });
    return book;
  }

  @Patch(':id')
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a book (librarian only)' })
  @ApiOkResponse({
    description: 'Updated book record with its genre.',
    type: BookResponseDto,
  })
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBookDto,
  ) {
    const book = await this.booksService.update(id, data);
    await this.audit.record(request.user, {
      action: 'book.update',
      entity: 'Book',
      entityId: id,
      metadata: { fields: Object.keys(data) },
      ipAddress: request.ip,
    });
    return book;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Delete a book (librarian only)' })
  @ApiOkResponse({ description: 'Deleted book record.', type: BookResponseDto })
  async remove(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    const book = await this.booksService.remove(id);
    await this.audit.record(request.user, {
      action: 'book.delete',
      entity: 'Book',
      entityId: id,
      metadata: { title: book.title, isbn: book.isbn },
      ipAddress: request.ip,
    });
    return book;
  }
}