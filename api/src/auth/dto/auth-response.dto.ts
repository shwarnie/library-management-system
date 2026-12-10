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
  @ApiProperty({ description: 'Short-lived JWT access token for Authorization: Bearer authentication.' })
  access_token!: string;

  @ApiProperty({
    description: 'Single-use refresh token. Exchange it at /auth/refresh before the access token expires.',
  })
  refresh_token!: string;

  @ApiProperty({ description: 'Access-token lifetime in seconds.', example: 900 })
  expires_in!: number;

  @ApiProperty({ type: AuthUserResponseDto })
  user!: AuthUserResponseDto;
}
