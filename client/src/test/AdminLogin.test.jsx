import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { login } from '../services/api.js';
import LoginPage from '../pages/LoginPage.jsx';
import App from '../App.jsx';

function createToken(role) {
  const payload = window.btoa(JSON.stringify({
    sub: 8,
    email: 'user@example.com',
    role,
    exp: Math.floor(Date.now() / 1000) + 3600,
  }));
  return `header.${payload}.signature`;
}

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
      await screen.findByText(/This account does not have librarian access/),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('access_token')).toBeNull();
    await waitFor(() => expect(login).toHaveBeenCalledOnce());
  });

  it('signs a librarian in and persists the token and user for refresh', async () => {
    const accessToken = createToken('LIBRARIAN');
    vi.mocked(login).mockResolvedValue({
      access_token: accessToken,
      user: {
        id: 8,
        name: 'Test Librarian',
        email: 'librarian@example.com',
        role: 'LIBRARIAN',
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginPage adminOnly />} />
          <Route path="/admin" element={<div>Librarian dashboard</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'librarian@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'LibrarianPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Librarian dashboard')).toBeInTheDocument();
    expect(window.localStorage.getItem('access_token')).toBe(accessToken);
    expect(JSON.parse(window.localStorage.getItem('auth_user'))).toMatchObject({
      id: 8,
      role: 'LIBRARIAN',
    });
  });

  it('uses the role in the signed token when an older API omits user details', async () => {
    const accessToken = createToken('LIBRARIAN');
    vi.mocked(login).mockResolvedValue({ access_token: accessToken });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginPage adminOnly />} />
          <Route path="/admin" element={<div>Librarian dashboard</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'librarian@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'LibrarianPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Librarian dashboard')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('auth_user'))).toMatchObject({
      id: 8,
      email: 'user@example.com',
      role: 'LIBRARIAN',
    });
  });

  it('rejects conflicting role values in the response and token', async () => {
    vi.mocked(login).mockResolvedValue({
      access_token: createToken('LIBRARIAN'),
      user: { role: 'PATRON' },
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <LoginPage adminOnly />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'LibrarianPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('The login response contained inconsistent role information.'),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('access_token')).toBeNull();
  });

  it('signs a patron in through the normal login page', async () => {
    const accessToken = createToken('PATRON');
    vi.mocked(login).mockResolvedValue({
      access_token: accessToken,
      user: {
        id: 8,
        name: 'Test Patron',
        email: 'user@example.com',
        role: 'PATRON',
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Patron home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'ReaderPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Patron home')).toBeInTheDocument();
    expect(window.localStorage.getItem('access_token')).toBe(accessToken);
    expect(JSON.parse(window.localStorage.getItem('auth_user'))).toMatchObject({
      id: 8,
      role: 'PATRON',
    });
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
