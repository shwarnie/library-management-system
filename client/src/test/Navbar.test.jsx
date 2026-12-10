import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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

describe('Navbar mobile menu', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('opens and closes with Escape while restoring focus to the menu button', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ReadingListProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<div>Home page</div>} />
          </Routes>
        </ReadingListProvider>
      </MemoryRouter>,
    );

    const menuButton = screen.getByRole('button', { name: 'Menu' });
    const navigation = screen.getByRole('navigation', { name: 'Main navigation' });
    fireEvent.click(menuButton);

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(navigation).toHaveClass('is-open');

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(navigation).not.toHaveClass('is-open');
    expect(menuButton).toHaveFocus();
  });

  it('closes the menu when a navigation link changes the route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ReadingListProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<div>Home page</div>} />
            <Route path="/discover" element={<div>Discover page</div>} />
          </Routes>
        </ReadingListProvider>
      </MemoryRouter>,
    );

    const menuButton = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(menuButton);
    fireEvent.click(screen.getByRole('link', { name: 'Discover books' }));

    expect(screen.getByText('Discover page')).toBeInTheDocument();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });
});
