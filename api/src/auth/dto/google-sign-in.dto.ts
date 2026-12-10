import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class GoogleSignInDto {
  @ApiProperty({
    description:
      'Supabase Auth session access token returned by the client after Google sign-in.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(8192)
  accessToken!: string;
}
