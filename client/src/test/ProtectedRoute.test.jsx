import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

function createToken(role, expiresAt = Math.floor(Date.now() / 1000) + 3600) {
  const payload = window.btoa(JSON.stringify({
    sub: 8,
    email: 'user@example.com',
    role,
    exp: expiresAt,
  }));
  return `header.${payload}.signature`;
}

describe('ProtectedRoute', () => {
  beforeEach(() => window.localStorage.clear());

  it('redirects without a token', () => {
    render(
      <MemoryRouter initialEntries={['/space-booking']}>
        <Routes>
          <Route
            path="/space-booking"
            element={
              <ProtectedRoute>
                <div>Protected content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects unauthorized admin access to the librarian sign-in route', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                <div>Admin content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Librarian sign-in page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Librarian sign-in page')).toBeInTheDocument();
  });

  it('renders children with an unexpired token', () => {
    window.localStorage.setItem('access_token', createToken('PATRON'));
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('restores librarian access from a valid stored session after refresh', () => {
    window.localStorage.setItem('access_token', createToken('LIBRARIAN'));
    window.localStorage.setItem(
      'auth_user',
      JSON.stringify({ id: 8, name: 'Test Librarian', role: 'LIBRARIAN' }),
    );

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                <div>Librarian dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Librarian sign-in page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Librarian dashboard')).toBeInTheDocument();
  });

  it('keeps patrons out of librarian-only routes', () => {
    window.localStorage.setItem('access_token', createToken('PATRON'));
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                <div>Librarian dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Librarian sign-in page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Librarian sign-in page')).toBeInTheDocument();
  });

  it.each([
    ['malformed', 'not-a-jwt'],
    ['expired', createToken('LIBRARIAN', Math.floor(Date.now() / 1000) - 1)],
  ])('redirects with a %s token', (_description, token) => {
    window.localStorage.setItem('access_token', token);
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                <div>Librarian dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Librarian sign-in page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Librarian sign-in page')).toBeInTheDocument();
  });
});
