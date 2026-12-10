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
import { GenresService } from './genres.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { GenreResponseDto } from './dto/genre-response.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
  ip?: string;
}

@Controller('genres')
@ApiTags('Genres')
export class GenresController {
  constructor(
    private readonly genresService: GenresService,
    private readonly audit: AuditService,
  ) {}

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
  async create(@Req() request: AuthenticatedRequest, @Body() data: CreateGenreDto) {
    const genre = await this.genresService.create(data);
    await this.audit.record(request.user, {
      action: 'genre.create',
      entity: 'Genre',
      entityId: genre.id,
      metadata: { name: genre.name },
      ipAddress: request.ip,
    });
    return genre;
  }

  @Put(':id')
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Update a genre (librarian only)' })
  @ApiOkResponse({ description: 'Updated genre record.', type: GenreResponseDto })
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateGenreDto,
  ) {
    const genre = await this.genresService.update(id, data);
    await this.audit.record(request.user, {
      action: 'genre.update',
      entity: 'Genre',
      entityId: id,
      metadata: { fields: Object.keys(data) },
      ipAddress: request.ip,
    });
    return genre;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Delete a genre (librarian only)' })
  @ApiOkResponse({ description: 'Deleted genre record.', type: GenreResponseDto })
  async remove(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    const genre = await this.genresService.remove(id);
    await this.audit.record(request.user, {
      action: 'genre.delete',
      entity: 'Genre',
      entityId: id,
      metadata: { name: genre.name },
      ipAddress: request.ip,
    });
    return genre;
  }
}