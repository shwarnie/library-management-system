import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Sam Reader' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'reader@example.com', format: 'email' })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 8, example: 'ReaderPass123!' })
  @IsString()
  @MinLength(8)
  password!: string;
}
