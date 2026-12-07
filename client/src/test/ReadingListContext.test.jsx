import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  ReadingListProvider,
  useReadingList,
} from '../context/ReadingListContext.jsx';

function ReadingListHarness() {
  const { books, addBook, removeBook, clearList } = useReadingList();
  const book = { id: 42, title: 'Test Book', author: 'Test Author' };

  return (
    <div>
      <span data-testid="count">{books.length}</span>
      <button type="button" onClick={() => addBook(book)}>Add</button>
      <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
      <button type="button" onClick={clearList}>Clear</button>
    </div>
  );
}

describe('ReadingListContext', () => {
  beforeEach(() => window.localStorage.clear());

  it('adds without duplicates and persists the list', () => {
    render(
      <ReadingListProvider>
        <ReadingListHarness />
      </ReadingListProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(JSON.parse(window.localStorage.getItem('library-reading-list'))).toHaveLength(1);
  });

  it('removes and clears books', () => {
    render(
      <ReadingListProvider>
        <ReadingListHarness />
      </ReadingListProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByTestId('count')).toHaveTextContent('0');

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('restores a persisted reading list', () => {
    window.localStorage.setItem(
      'library-reading-list',
      JSON.stringify([{ id: 7, title: 'Persisted', author: 'Reader' }]),
    );
    render(
      <ReadingListProvider>
        <ReadingListHarness />
      </ReadingListProvider>,
    );
    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });
});
