import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface VerifiedGoogleProfile {
  uid: string;
  email: string;
  name?: string;
}

/**
 * Verifies Firebase ID tokens with the Admin SDK, which checks the signature
 * against the project's keys, the issuer, the audience (project id) and the
 * expiry, and with checkRevoked also rejects tokens of disabled or signed-out
 * users. Nothing the client sends about identity or roles is trusted.
 */
@Injectable()
export class FirebaseAuthService {
  private readonly logger = new Logger(FirebaseAuthService.name);
  private app: App | null = null;

  get isConfigured(): boolean {
    return Boolean(
      process.env.FIREBASE_PROJECT_ID?.trim() &&
        process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
        process.env.FIREBASE_PRIVATE_KEY?.trim(),
    );
  }

  async verifyGoogleIdToken(idToken: string): Promise<VerifiedGoogleProfile> {
    // Resolved before the try block so a misconfigured server reports 503
    // instead of looking like an invalid token.
    const auth = getAuth(this.getApp());

    let decoded;
    try {
      decoded = await auth.verifyIdToken(idToken, true);
    } catch (error) {
      // The token itself is never logged: it is a credential.
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String(error.code)
          : 'unknown';
      this.logger.warn(`Rejected a Firebase ID token (${code})`);
      throw new UnauthorizedException(
        'Google sign-in could not be verified. Please try again.',
      );
    }

    if (!decoded.email || decoded.email_verified !== true) {
      throw new UnauthorizedException(
        'Your Google account does not have a verified email address.',
      );
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
    };
  }

  private getApp(): App {
    if (this.app) {
      return this.app;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    // Render and most hosts store the key with literal \n escapes.
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();

    if (!projectId || !clientEmail || !privateKey) {
      throw new ServiceUnavailableException(
        'Google sign-in is not configured on this server.',
      );
    }

    try {
      const credential = cert({ projectId, clientEmail, privateKey });
      this.app = getApps()[0] ?? initializeApp({ credential, projectId });
    } catch (error) {
      // Never include the key material in the message.
      this.logger.error(
        'Firebase service account credentials are invalid',
        error instanceof Error ? error.stack : undefined,
      );
      throw new ServiceUnavailableException(
        'Google sign-in is not configured correctly on this server.',
      );
    }

    return this.app;
  }
}
