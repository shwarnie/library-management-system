import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class ProfileResponseDto {
  @ApiProperty({ example: 42 })
  id!: number;

  @ApiProperty({ example: 'Sam Reader' })
  name!: string;

  @ApiProperty({ example: 'reader@example.com', format: 'email' })
  email!: string;

  @ApiProperty({ enum: Role, example: Role.PATRON })
  role!: Role;
}
