/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'library-reading-list';
const ReadingListContext = createContext(null);

function readStoredBooks() {
  try {
    const storedBooks = window.localStorage.getItem(STORAGE_KEY);
    if (!storedBooks) {
      return [];
    }

    const books = JSON.parse(storedBooks);
    if (!Array.isArray(books)) {
      return [];
    }

    return books.filter(
      (book, index) =>
        book &&
        typeof book === 'object' &&
        book.id !== undefined &&
        books.findIndex(
          (candidate) =>
            candidate &&
            typeof candidate === 'object' &&
            String(candidate.id) === String(book.id),
        ) === index,
    );
  } catch (error) {
    console.error('Unable to restore the reading list from localStorage.', error);
    return [];
  }
}

function readingListReducer(books, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      return books.some((book) => String(book.id) === String(action.book.id))
        ? books
        : [...books, action.book];
    case 'REMOVE_BOOK':
      return books.filter((book) => String(book.id) !== String(action.id));
    case 'CLEAR_LIST':
      return [];
    default:
      return books;
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(
    readingListReducer,
    undefined,
    readStoredBooks,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error('Unable to save the reading list to localStorage.', error);
    }
  }, [books]);

  const value = useMemo(
    () => ({
      books,
      addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
      removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', id }),
      clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    }),
    [books],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider.');
  }
  return context;
}
