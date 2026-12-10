import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

export interface VerifiedGoogleProfile {
  uid: string;
  email: string;
  name?: string;
}

interface SupabaseAuthUser {
  id?: string;
  email?: string | null;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
  app_metadata?: { provider?: string; providers?: string[] };
  user_metadata?: { full_name?: string; name?: string };
}

/**
 * Verifies the session token Supabase Auth issues after a Google sign-in.
 *
 * Supabase validates the token's signature, expiry and session state itself, so
 * the API asks its `/auth/v1/user` endpoint with the server-side secret key and
 * trusts only what comes back: the user id, the verified email and the provider.
 * Nothing the browser claims about identity or roles is used.
 */
@Injectable()
export class SupabaseAuthService {
  private readonly logger = new Logger(SupabaseAuthService.name);

  get isConfigured(): boolean {
    return Boolean(this.baseUrl && this.secretKey);
  }

  async verifyGoogleAccessToken(
    accessToken: string,
  ): Promise<VerifiedGoogleProfile> {
    // Resolved before the request so a misconfigured server reports 503 instead
    // of looking like an invalid token.
    const baseUrl = this.baseUrl;
    const secretKey = this.secretKey;
    if (!baseUrl || !secretKey) {
      throw new ServiceUnavailableException(
        'Google sign-in is not configured on this server.',
      );
    }

    let response: Response;
    try {
      response = await fetch(`${baseUrl}/auth/v1/user`, {
        headers: {
          apikey: secretKey,
          Authorization: `Bearer ${accessToken}`,
        },
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      // The token and the key are never logged: both are credentials.
      this.logger.error(
        'Could not reach Supabase Auth to verify a Google session',
        error instanceof Error ? error.stack : undefined,
      );
      throw new ServiceUnavailableException(
        'Google sign-in is temporarily unavailable. Please try again.',
      );
    }

    if (!response.ok) {
      this.logger.warn(
        `Rejected a Supabase session token (${response.status})`,
      );
      throw new UnauthorizedException(
        'Google sign-in could not be verified. Please try again.',
      );
    }

    let user: SupabaseAuthUser;
    try {
      user = (await response.json()) as SupabaseAuthUser;
    } catch {
      throw new UnauthorizedException(
        'Google sign-in could not be verified. Please try again.',
      );
    }

    const provider = user.app_metadata?.provider;
    const providers =
      user.app_metadata?.providers ?? (provider ? [provider] : []);
    if (!providers.includes('google')) {
      throw new UnauthorizedException(
        'This account was not created with Google. Sign in with your password instead.',
      );
    }

    // An email that Supabase has not confirmed is not proof of ownership, so it
    // can never be used to take over an existing library account.
    if (!user.email || !(user.email_confirmed_at ?? user.confirmed_at)) {
      throw new UnauthorizedException(
        'Your Google account does not have a verified email address.',
      );
    }

    if (!user.id) {
      throw new UnauthorizedException(
        'Google sign-in could not be verified. Please try again.',
      );
    }

    return {
      uid: user.id,
      email: user.email,
      name: user.user_metadata?.full_name ?? user.user_metadata?.name,
    };
  }

  private get baseUrl(): string | undefined {
    return process.env.SUPABASE_URL?.trim().replace(/\/+$/, '') || undefined;
  }

  private get secretKey(): string | undefined {
    return process.env.SUPABASE_SECRET_KEY?.trim() || undefined;
  }
}
