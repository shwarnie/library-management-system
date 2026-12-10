import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';
import { NormalizeEmail } from './normalized-email.decorator.js';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'reader@example.com', format: 'email' })
  @NormalizeEmail()
  @IsEmail()
  email!: string;
}
