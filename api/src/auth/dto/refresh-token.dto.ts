import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token issued with the previous login or refresh.' })
  @IsString()
  @Length(64, 256)
  refreshToken!: string;
}
