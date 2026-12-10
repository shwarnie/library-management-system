import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BookCover from '../components/BookCover.jsx';

describe('BookCover', () => {
  it('shows the placeholder when the cover image fails and keeps its dimensions', () => {
    const book = {
      id: 1,
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      coverImage: 'https://covers.example/book.jpg',
    };

    const { rerender } = render(<BookCover book={book} />);
    const image = screen.getByRole('img', { name: 'Cover of Things Fall Apart' });

    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('width', '300');
    expect(image).toHaveAttribute('height', '450');

    fireEvent.error(image);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Things Fall Apart')).toBeInTheDocument();

    rerender(
      <BookCover
        book={{ ...book, coverImage: 'https://covers.example/another-book.jpg' }}
      />,
    );
    expect(screen.getByRole('img', { name: 'Cover of Things Fall Apart' })).toBeInTheDocument();
  });
});
