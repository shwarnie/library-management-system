import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { NormalizeEmail } from './normalized-email.decorator.js';

export class RegisterDto {
  @ApiProperty({ example: 'Sam Reader' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'reader@example.com', format: 'email' })
  @NormalizeEmail()
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 8, example: 'ReaderPass123!' })
  @IsString()
  @MinLength(8)
  password!: string;
}
