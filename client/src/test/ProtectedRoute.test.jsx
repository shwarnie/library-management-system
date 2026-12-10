import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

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
    const payload = window.btoa(
      JSON.stringify({ sub: 1, exp: Math.floor(Date.now() / 1000) + 3600 }),
    );
    window.localStorage.setItem('access_token', `header.${payload}.signature`);
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});
