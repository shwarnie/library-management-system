import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class AuthUserResponseDto {
  @ApiProperty({ example: 42 })
  id!: number;

  @ApiProperty({ example: 'Sam Reader' })
  name!: string;

  @ApiProperty({ example: 'reader@example.com', format: 'email' })
  email!: string;

  @ApiProperty({ enum: Role, example: Role.PATRON })
  role!: Role;
}

export class AuthResponseDto {
  @ApiProperty({ description: 'JWT access token for Authorization: Bearer authentication.' })
  access_token!: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user!: AuthUserResponseDto;
}
