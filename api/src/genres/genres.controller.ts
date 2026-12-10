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

import { GenresService } from './genres.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { GenreResponseDto } from './dto/genre-response.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('genres')
@ApiTags('Genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @Get()
  @ApiOperation({ summary: 'List book genres' })
  @ApiOkResponse({
    description: 'Genres with the count of books in each genre.',
    type: [GenreResponseDto],
  })
  findAll() {
    return this.genresService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a genre and its books' })
  @ApiOkResponse({
    description: 'Genre record with associated books.',
    type: GenreResponseDto,
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Create a genre (librarian only)' })
  @ApiCreatedResponse({
    description: 'Created genre record.',
    type: GenreResponseDto,
  })
  create(@Body() data: CreateGenreDto) {
    return this.genresService.create(data);
  }

  @Put(':id')
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a genre (librarian only)' })
  @ApiOkResponse({ description: 'Updated genre record.', type: GenreResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateGenreDto,
  ) {
    return this.genresService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Delete a genre (librarian only)' })
  @ApiOkResponse({ description: 'Deleted genre record.', type: GenreResponseDto })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.remove(id);
  }
}