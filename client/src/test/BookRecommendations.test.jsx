import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BookRecommendations from '../components/BookRecommendations.jsx';
import { getBookRecommendations } from '../services/api.js';

vi.mock('../services/api.js', () => ({
  getBookRecommendations: vi.fn(),
}));

const recommendations = [
  {
    id: 2,
    title: 'The Second Shelf',
    author: 'Ada Reader',
    genre: { id: 1, name: 'Fantasy', slug: 'fantasy' },
  },
  {
    id: 3,
    title: 'A Quiet Chapter',
    author: 'Ben Author',
    genre: { id: 1, name: 'Fantasy', slug: 'fantasy' },
  },
];

function renderSection() {
  return render(
    <MemoryRouter>
      <BookRecommendations bookId={1} />
    </MemoryRouter>,
  );
}

describe('BookRecommendations', () => {
  beforeEach(() => vi.clearAllMocks());

  afterEach(() => {
    delete HTMLElement.prototype.scrollWidth;
    delete HTMLElement.prototype.clientWidth;
    delete HTMLElement.prototype.scrollTo;
    delete HTMLElement.prototype.scrollBy;
  });

  it('displays recommended book covers, titles, authors and genres', async () => {
    getBookRecommendations.mockResolvedValue(recommendations);

    renderSection();

    await waitFor(() =>
      expect(screen.getAllByText('The Second Shelf').length).toBeGreaterThan(0),
    );
    expect(screen.getAllByText('A Quiet Chapter').length).toBeGreaterThan(0);
    expect(screen.getByText('by Ada Reader')).toBeInTheDocument();
    expect(screen.getAllByText('Fantasy')).toHaveLength(2);
    expect(
      screen.getByRole('link', {
        name: 'View The Second Shelf by Ada Reader',
      }),
    ).toHaveAttribute('href', '/books/2');
  });

  it('hides the carousel arrows when every recommendation fits on screen', async () => {
    getBookRecommendations.mockResolvedValue(recommendations);

    renderSection();

    await screen.findByRole('link', {
      name: 'View The Second Shelf by Ada Reader',
    });
    expect(
      screen.queryByRole('button', { name: 'Previous recommendations' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Next recommendations' }),
    ).not.toBeInTheDocument();
  });

  it('loops back to the start when next is used at the end', async () => {
    getBookRecommendations.mockResolvedValue(recommendations);
    const scrollTo = vi.fn();
    const scrollBy = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get: () => 600,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 300,
    });
    HTMLElement.prototype.scrollTo = scrollTo;
    HTMLElement.prototype.scrollBy = scrollBy;

    renderSection();

    const next = await screen.findByRole('button', {
      name: 'Next recommendations',
    });
    const track = next.parentElement.querySelector('.recommendation-track');
    Object.defineProperty(track, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 300,
    });
    fireEvent.scroll(track);

    await userEvent.click(next);

    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: 'smooth' });
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('shows a loading state while recommendations are fetched', () => {
    getBookRecommendations.mockReturnValue(new Promise(() => {}));

    renderSection();

    expect(screen.getByLabelText('Loading recommendations')).toBeInTheDocument();
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows an error state and retries the request', async () => {
    getBookRecommendations
      .mockRejectedValueOnce(new Error('Recommendations are unavailable.'))
      .mockResolvedValueOnce(recommendations);

    renderSection();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Recommendations are unavailable.',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() =>
      expect(screen.getAllByText('The Second Shelf').length).toBeGreaterThan(0),
    );
    expect(getBookRecommendations).toHaveBeenCalledTimes(2);
  });

  it('shows an empty state when no other books share the genre', async () => {
    getBookRecommendations.mockResolvedValue([]);

    renderSection();

    expect(
      await screen.findByText(/No other books on this shelf just yet/),
    ).toBeInTheDocument();
  });
});
