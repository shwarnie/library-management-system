import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok', 'degraded'], example: 'ok' })
  status!: 'ok' | 'degraded';

  @ApiProperty({ enum: ['up'], example: 'up' })
  api!: 'up';

  @ApiProperty({ enum: ['connected', 'unavailable'], example: 'connected' })
  database!: 'connected' | 'unavailable';
}
