import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BookDetail from '../pages/BookDetail.jsx';

vi.mock('../services/api.js', () => ({
  ApiError: class ApiError extends Error {},
  getBook: vi.fn().mockResolvedValue({
    id: 1,
    title: 'Test Book',
    author: 'Test Author',
    isbn: '123',
    description: 'Test description',
    availableCopies: 2,
    totalCopies: 2,
  }),
  getBookReviews: vi.fn().mockResolvedValue({
    averageRating: 4.5,
    reviewCount: 2,
    reviews: [
      {
        id: 10,
        rating: 5,
        comment: 'A lovely read.',
        userId: 99,
        user: { id: 99, name: 'Reader One' },
      },
    ],
  }),
  getBookRecommendations: vi.fn().mockResolvedValue([]),
  createBookReview: vi.fn(),
  updateBookReview: vi.fn(),
}));

describe('BookDetail reviews', () => {
  beforeEach(() => window.localStorage.clear());

  it('displays the average and individual reviews', async () => {
    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByText(/4.5 from 2/)).toBeInTheDocument(),
    );
    expect(screen.getByText('A lovely read.')).toBeInTheDocument();
    expect(screen.getByText('You May Also Like')).toBeInTheDocument();
  });

  it('offers sign-in rather than an anonymous review form', async () => {
    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() =>
      expect(screen.getByText('Sign in to review this book')).toBeInTheDocument(),
    );
  });
});
