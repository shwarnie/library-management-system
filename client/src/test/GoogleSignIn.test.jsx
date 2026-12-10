import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { loginWithGoogle } from '../services/api.js';
import {
  GOOGLE_SIGN_IN_CANCELLED,
  completeGoogleSignIn,
  startGoogleSignIn,
} from '../services/supabaseClient.js';

vi.mock('../services/supabaseClient.js', () => ({
  GOOGLE_SIGN_IN_CANCELLED: 'cancelled',
  isGoogleSignInConfigured: true,
  completeGoogleSignIn: vi.fn(),
  startGoogleSignIn: vi.fn(),
}));

vi.mock('../services/api.js', async (importOriginal) => ({
  ...(await importOriginal()),
  loginWithGoogle: vi.fn(),
}));

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Normally the user arrives here from Google with nothing to resume.
    vi.mocked(completeGoogleSignIn).mockResolvedValue(null);
    vi.mocked(startGoogleSignIn).mockResolvedValue(undefined);
  });

  it('sends the browser to Google and shows a busy state', async () => {
    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));

    await waitFor(() => expect(startGoogleSignIn).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('button', { name: /Connecting/ })).toBeDisabled();
    expect(loginWithGoogle).not.toHaveBeenCalled();
  });

  it('finishes a sign-in that returned from Google and exchanges the session', async () => {
    const onAuthenticated = vi.fn();
    vi.mocked(completeGoogleSignIn).mockResolvedValue('supabase-session-token');
    vi.mocked(loginWithGoogle).mockResolvedValue({ access_token: 'access' });

    render(<GoogleSignInButton onAuthenticated={onAuthenticated} />);

    await waitFor(() =>
      expect(onAuthenticated).toHaveBeenCalledWith({ access_token: 'access' }),
    );
    expect(loginWithGoogle).toHaveBeenCalledWith('supabase-session-token');
    expect(startGoogleSignIn).not.toHaveBeenCalled();
  });

  it('stays quiet when the user cancels at Google', async () => {
    vi.mocked(completeGoogleSignIn).mockRejectedValue(
      new Error(GOOGLE_SIGN_IN_CANCELLED),
    );

    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Continue with Google/ })).toBeEnabled(),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reports a failed API exchange', async () => {
    vi.mocked(completeGoogleSignIn).mockResolvedValue('supabase-session-token');
    vi.mocked(loginWithGoogle).mockRejectedValue(
      new Error('Google sign-in could not be verified. Please try again.'),
    );

    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);

    expect(
      await screen.findByText('Google sign-in could not be verified. Please try again.'),
    ).toBeInTheDocument();
  });
});
