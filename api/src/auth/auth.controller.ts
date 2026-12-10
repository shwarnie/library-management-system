import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { GoogleSignInDto } from './dto/google-sign-in.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a patron account' })
  @ApiCreatedResponse({ description: 'Account created and tokens issued.', type: AuthResponseDto })
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in and receive an access and refresh token' })
  @ApiOkResponse({ description: 'Credentials accepted and tokens issued.', type: AuthResponseDto })
  login(@Body() data: LoginDto) {
    return this.authService.login(data);
  }

  @Post('google')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in with a verified Google account' })
  @ApiOkResponse({ description: 'Verified Google session accepted and tokens issued.', type: AuthResponseDto })
  googleSignIn(@Body() data: GoogleSignInDto) {
    return this.authService.googleSignIn(data);
  }

  @Post('refresh')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Exchange a refresh token for a new token pair' })
  @ApiOkResponse({ description: 'Rotated tokens and the current user.', type: AuthResponseDto })
  refresh(@Body() data: RefreshTokenDto) {
    return this.authService.refresh(data);
  }

  @Post('logout')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Invalidate the refresh token for this session' })
  @ApiOkResponse({ description: 'The refresh token is no longer valid.' })
  logout(@Body() data: RefreshTokenDto) {
    return this.authService.logout(data);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Request a password reset email' })
  @ApiOkResponse({ description: 'A privacy-preserving reset request confirmation.' })
  forgotPassword(@Body() data: ForgotPasswordDto) {
    return this.authService.requestPasswordReset(data);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Set a new password with a reset token' })
  @ApiOkResponse({ description: 'Password has been updated.' })
  resetPassword(@Body() data: ResetPasswordDto) {
    return this.authService.resetPassword(data);
  }
}
