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

import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { BookResponseDto } from './dto/book-response.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

@Controller('books')
@ApiTags('Books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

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
  ) {
    return this.booksService.findAll({ genreId, search, page, limit });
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
  @ApiOperation({ summary: 'Get a book and its reviews' })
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
  create(@Body() data: CreateBookDto) {
    return this.booksService.create(data);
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
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBookDto,
  ) {
    return this.booksService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Delete a book (librarian only)' })
  @ApiOkResponse({ description: 'Deleted book record.', type: BookResponseDto })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}