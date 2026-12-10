import {
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { verifyIdToken } = vi.hoisted(() => ({ verifyIdToken: vi.fn() }));

vi.mock('firebase-admin/app', () => ({
  cert: vi.fn((credentials) => ({ credentials })),
  getApps: vi.fn(() => []),
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase-admin/auth', () => ({
  getAuth: vi.fn(() => ({ verifyIdToken })),
}));

import { FirebaseAuthService } from './firebase-auth.service.js';

describe('FirebaseAuthService', () => {
  beforeEach(() => {
    verifyIdToken.mockReset();
    process.env.FIREBASE_PROJECT_ID = 'shani-finds';
    process.env.FIREBASE_CLIENT_EMAIL = 'firebase-adminsdk@shani-finds.iam.gserviceaccount.com';
    process.env.FIREBASE_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----';
  });

  afterEach(() => {
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;
  });

  it('reports itself configured only when the service account is present', () => {
    expect(new FirebaseAuthService().isConfigured).toBe(true);

    delete process.env.FIREBASE_PRIVATE_KEY;
    expect(new FirebaseAuthService().isConfigured).toBe(false);
  });

  it('refuses to verify when the service account is missing', async () => {
    delete process.env.FIREBASE_PROJECT_ID;

    await expect(new FirebaseAuthService().verifyGoogleIdToken('token')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(verifyIdToken).not.toHaveBeenCalled();
  });

  it('returns the verified profile and checks revocation', async () => {
    verifyIdToken.mockResolvedValue({
      uid: 'firebase-uid',
      email: 'reader@example.com',
      email_verified: true,
      name: 'Reader',
    });

    const profile = await new FirebaseAuthService().verifyGoogleIdToken('token');

    expect(verifyIdToken).toHaveBeenCalledWith('token', true);
    expect(profile).toEqual({
      uid: 'firebase-uid',
      email: 'reader@example.com',
      name: 'Reader',
    });
  });

  it('rejects an unverified email address', async () => {
    verifyIdToken.mockResolvedValue({
      uid: 'firebase-uid',
      email: 'reader@example.com',
      email_verified: false,
    });

    await expect(
      new FirebaseAuthService().verifyGoogleIdToken('token'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an invalid or expired token without leaking the reason', async () => {
    verifyIdToken.mockRejectedValue(
      Object.assign(new Error('Firebase ID token has expired'), {
        code: 'auth/id-token-expired',
      }),
    );

    await expect(
      new FirebaseAuthService().verifyGoogleIdToken('token'),
    ).rejects.toThrow('Google sign-in could not be verified. Please try again.');
  });
});
