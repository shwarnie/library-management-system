import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service.js';
import { HealthResponseDto } from './dto/health-response.dto.js';

@Controller('health')
@ApiTags('Health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Check API and database availability' })
  @ApiOkResponse({
    description: 'The API and database are reachable.',
    type: HealthResponseDto,
  })
  @ApiServiceUnavailableResponse({
    description: 'The API is running, but the database is unavailable.',
    type: HealthResponseDto,
  })
  async check(): Promise<HealthResponseDto> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', api: 'up', database: 'connected' };
    } catch {
      this.logger.warn('Health check could not reach the database');
      throw new ServiceUnavailableException({
        status: 'degraded',
        api: 'up',
        database: 'unavailable',
      });
    }
  }
}
