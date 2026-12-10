import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { loginWithGoogle } from '../services/api.js';
import {
  GOOGLE_SIGN_IN_CANCELLED,
  getGoogleIdToken,
} from '../services/firebaseClient.js';

vi.mock('../services/firebaseClient.js', () => ({
  GOOGLE_SIGN_IN_CANCELLED: 'cancelled',
  isGoogleSignInConfigured: true,
  getGoogleIdToken: vi.fn(),
}));

vi.mock('../services/api.js', async (importOriginal) => ({
  ...(await importOriginal()),
  loginWithGoogle: vi.fn(),
}));

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exchanges the Firebase ID token for a library session', async () => {
    const onAuthenticated = vi.fn();
    vi.mocked(getGoogleIdToken).mockResolvedValue('firebase-id-token');
    vi.mocked(loginWithGoogle).mockResolvedValue({ access_token: 'access' });

    render(<GoogleSignInButton onAuthenticated={onAuthenticated} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));

    await waitFor(() =>
      expect(onAuthenticated).toHaveBeenCalledWith({ access_token: 'access' }),
    );
    expect(loginWithGoogle).toHaveBeenCalledWith('firebase-id-token');
  });

  it('shows a busy state while the popup is open', async () => {
    let resolveToken;
    vi.mocked(getGoogleIdToken).mockReturnValue(
      new Promise((resolve) => {
        resolveToken = resolve;
      }),
    );
    vi.mocked(loginWithGoogle).mockResolvedValue({ access_token: 'access' });

    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));

    expect(
      await screen.findByRole('button', { name: /Connecting/ }),
    ).toBeDisabled();

    resolveToken('firebase-id-token');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Continue with Google/ })).toBeEnabled(),
    );
  });

  it('stays quiet when the user cancels the popup', async () => {
    vi.mocked(getGoogleIdToken).mockRejectedValue(new Error(GOOGLE_SIGN_IN_CANCELLED));

    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Continue with Google/ })).toBeEnabled(),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reports a failed API exchange', async () => {
    vi.mocked(getGoogleIdToken).mockResolvedValue('firebase-id-token');
    vi.mocked(loginWithGoogle).mockRejectedValue(
      new Error('Google sign-in could not be verified. Please try again.'),
    );

    render(<GoogleSignInButton onAuthenticated={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));

    expect(
      await screen.findByText('Google sign-in could not be verified. Please try again.'),
    ).toBeInTheDocument();
  });
});
