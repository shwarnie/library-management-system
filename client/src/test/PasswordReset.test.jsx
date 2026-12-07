import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx';

vi.mock('../services/api.js', () => ({
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
}));

import { forgotPassword, resetPassword } from '../services/api.js';

describe('Password reset pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the recovery confirmation', async () => {
    forgotPassword.mockResolvedValue({
      message: 'If an account exists, a reset link is on its way.',
    });
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'reader@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith('reader@example.com');
      expect(screen.getByRole('status')).toHaveTextContent('reset link');
    });
  });

  it('rejects mismatched passwords before calling the API', () => {
    render(
      <MemoryRouter initialEntries={['/reset-password?token=valid-token']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'password-one' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'password-two' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match');
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
