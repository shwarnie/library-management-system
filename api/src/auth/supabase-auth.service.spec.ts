import {
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SupabaseAuthService } from './supabase-auth.service.js';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('SupabaseAuthService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    process.env.SUPABASE_URL = 'https://project.supabase.co/';
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
  });

  it('reports itself configured only when the URL and secret key are present', () => {
    expect(new SupabaseAuthService().isConfigured).toBe(true);

    delete process.env.SUPABASE_SECRET_KEY;
    expect(new SupabaseAuthService().isConfigured).toBe(false);
  });

  it('refuses to verify when the server is not configured', async () => {
    delete process.env.SUPABASE_URL;

    await expect(
      new SupabaseAuthService().verifyGoogleAccessToken('token'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns the verified profile of a Google user', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 'e7e1f0c0-1e0f-4c0f-9c6a-3f1a2b3c4d5e',
        email: 'reader@example.com',
        email_confirmed_at: '2026-12-01T10:00:00Z',
        app_metadata: { provider: 'google', providers: ['google'] },
        user_metadata: { full_name: 'Reader Person' },
      }),
    );

    const profile = await new SupabaseAuthService().verifyGoogleAccessToken(
      'session-token',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://project.supabase.co/auth/v1/user',
      expect.objectContaining({
        headers: {
          apikey: 'sb_secret_test',
          Authorization: 'Bearer session-token',
        },
      }),
    );
    expect(profile).toEqual({
      uid: 'e7e1f0c0-1e0f-4c0f-9c6a-3f1a2b3c4d5e',
      email: 'reader@example.com',
      name: 'Reader Person',
    });
  });

  it('rejects a session that was not created with Google', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 'user-id',
        email: 'reader@example.com',
        email_confirmed_at: '2026-12-01T10:00:00Z',
        app_metadata: { provider: 'email', providers: ['email'] },
      }),
    );

    await expect(
      new SupabaseAuthService().verifyGoogleAccessToken('session-token'),
    ).rejects.toThrow('This account was not created with Google');
  });

  it('rejects an unconfirmed email address', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 'user-id',
        email: 'reader@example.com',
        email_confirmed_at: null,
        confirmed_at: null,
        app_metadata: { provider: 'google', providers: ['google'] },
      }),
    );

    await expect(
      new SupabaseAuthService().verifyGoogleAccessToken('session-token'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an invalid or expired session without leaking the reason', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 401 }, 403));

    await expect(
      new SupabaseAuthService().verifyGoogleAccessToken('session-token'),
    ).rejects.toThrow('Google sign-in could not be verified. Please try again.');
  });

  it('reports an unreachable Auth server as unavailable, not as a bad token', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(
      new SupabaseAuthService().verifyGoogleAccessToken('session-token'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
