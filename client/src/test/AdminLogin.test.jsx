import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { login } from '../services/api.js';
import LoginPage from '../pages/LoginPage.jsx';
import App from '../App.jsx';

vi.mock('../services/api.js', async (importOriginal) => ({
  ...await importOriginal(),
  login: vi.fn(),
}));

describe('Librarian sign-in', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('does not grant admin access to a patron account', async () => {
    vi.mocked(login).mockResolvedValue({
      access_token: 'patron-token',
      user: { role: 'PATRON' },
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <LoginPage adminOnly />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'reader@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'ReaderPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('This account does not have librarian access.'),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('access_token')).toBeNull();
    await waitFor(() => expect(login).toHaveBeenCalledOnce());
  });

  it('redirects the dashboard alias to librarian sign-in when unauthenticated', () => {
    render(
      <MemoryRouter initialEntries={['/admin/login/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Librarian sign in' }),
    ).toBeInTheDocument();
  });
});
