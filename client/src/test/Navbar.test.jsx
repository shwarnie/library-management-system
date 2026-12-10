import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import Navbar from '../components/Navbar.jsx';
import { ReadingListProvider } from '../context/ReadingListContext.jsx';

function createToken() {
  const payload = window.btoa(JSON.stringify({
    sub: 8,
    email: 'librarian@example.com',
    role: 'LIBRARIAN',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }));
  return `header.${payload}.signature`;
}

describe('Navbar authentication actions', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('clears the stored session on logout', () => {
    window.localStorage.setItem('access_token', createToken());
    window.localStorage.setItem(
      'auth_user',
      JSON.stringify({ id: 8, email: 'librarian@example.com', role: 'LIBRARIAN' }),
    );

    render(
      <MemoryRouter>
        <ReadingListProvider>
          <Navbar />
        </ReadingListProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('link', { name: 'Sign out' }));

    expect(window.localStorage.getItem('access_token')).toBeNull();
    expect(window.localStorage.getItem('auth_user')).toBeNull();
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });
});
