import { useCallback, useEffect, useRef, useState } from 'react';
import { getBooks } from '../services/api.js';
import BookCover from './BookCover.jsx';
import BookReader from './BookReader.jsx';
import FoundStack from './FoundStack.jsx';
import Mascot from './Mascot.jsx';

const SHELF_BOOK_LIMIT = 7;

// One relaxed pull-and-plop, measured in milliseconds.
const BEAT = {
  lift: 660,
  open: 1080,
  fly: 2120,
  land: 2700,
  rest: 3700,
};

function motionIsReduced() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function BookShelf() {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retryCount, setRetryCount] = useState(0);
  const [foundBooks, setFoundBooks] = useState([]);
  const [openBook, setOpenBook] = useState(null);
  const [pullId, setPullId] = useState(null);
  const [dupeId, setDupeId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [flight, setFlight] = useState(null);
  const [mood, setMood] = useState('idle');
  const [say, setSay] = useState('');

  const stackRef = useRef(null);
  const triggerRef = useRef(null);
  const timersRef = useRef([]);
  const busyRef = useRef(false);
  const moodTokenRef = useRef(0);

  const after = useCallback((delay, callback) => {
    timersRef.current.push(window.setTimeout(callback, delay));
  }, []);

  const calmDownLater = useCallback(
    (delay) => {
      const token = moodTokenRef.current + 1;
      moodTokenRef.current = token;
      after(delay, () => {
        if (moodTokenRef.current === token) {
          setMood('idle');
          setSay('');
        }
      });
    },
    [after],
  );

  useEffect(() => {
    const controller = new AbortController();

    getBooks({}, { signal: controller.signal })
      .then((fetchedBooks) => {
        setBooks(fetchedBooks.slice(0, SHELF_BOOK_LIMIT));
        setStatus('ready');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error');
        }
      });

    return () => controller.abort();
  }, [retryCount]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    },
    [],
  );

  const closeReader = useCallback(() => {
    setOpenBook(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  function readBook(book, event) {
    triggerRef.current = event.currentTarget;
    setOpenBook(book);
  }

  function giveBack(book) {
    setMood('shy');
    setSay(`${book.title} is already in your stack.`);
    setDupeId(book.id);
    after(1400, () => setDupeId(null));
    calmDownLater(1500);
  }

  function commitBook(book) {
    setFoundBooks((previous) =>
      previous.some((item) => item.id === book.id) ? previous : [book, ...previous],
    );
    setFlight(null);
    setMood('cheer');
    setSay('A lovely find!');
    busyRef.current = false;
    calmDownLater(BEAT.rest);
  }

  function pullBook(book, sourceElement) {
    if (busyRef.current) {
      return;
    }

    if (foundBooks.some((item) => item.id === book.id)) {
      giveBack(book);
      return;
    }

    // Reduced motion: skip the flight, just add the book with a quiet bounce.
    if (motionIsReduced()) {
      commitBook(book);
      return;
    }

    const sourceBounds = sourceElement.getBoundingClientRect();
    const startStyle = {
      left: `${sourceBounds.left}px`,
      top: `${sourceBounds.top}px`,
      width: `${sourceBounds.width}px`,
      height: `${sourceBounds.height}px`,
    };

    busyRef.current = true;
    setMood('reach');
    setSay('Let me pull this one out…');
    setPullId(book.id);

    after(300, () => setMood('pull'));

    after(BEAT.lift, () => {
      setPullId(null);
      setFlight({ book, phase: 'lift', style: startStyle });
    });

    after(BEAT.open, () => {
      setFlight((current) => (current ? { ...current, phase: 'open' } : current));
    });

    after(BEAT.fly, () => {
      const pile = stackRef.current?.getBoundingClientRect();
      const sourceCenterX = sourceBounds.left + sourceBounds.width / 2;
      const sourceCenterY = sourceBounds.top + sourceBounds.height / 2;
      const targetX = pile ? pile.left + pile.width / 2 : sourceCenterX;
      const targetY = pile ? pile.top + 18 : sourceCenterY - 140;

      setFlight((current) =>
        current
          ? {
              ...current,
              phase: 'fly',
              dx: targetX - sourceCenterX,
              dy: targetY - sourceCenterY,
            }
          : current,
      );
    });

    after(BEAT.land, () => commitBook(book));
  }

  function removeBook(book) {
    setRemovingId(book.id);
    after(240, () => {
      setFoundBooks((previous) => previous.filter((item) => item.id !== book.id));
      setRemovingId(null);
    });
  }

  function clearStack() {
    setFoundBooks([]);
    setMood('idle');
    setSay('');
  }

  const shelfBusy = Boolean(pullId || flight);
  const shelfState = ['shelf-books', shelfBusy ? 'is-busy' : ''].filter(Boolean).join(' ');
  const fallbackLine = foundBooks.length
    ? 'Happy reading!'
    : 'I can reach the high shelf for you.';

  return (
    <section className="reading-room" id="reading-room" aria-labelledby="shelf-heading">
      <div className="reading-room-heading">
        <div>
          <p className="eyebrow">THE READING ROOM</p>
          <h2 id="shelf-heading">Take a book down from the shelf.</h2>
        </div>
        <p className="reading-room-note">
          Tap a cover and Shani will pull it out. Swipe the shelf for more, then
          open or remove any book in your stack.
        </p>
      </div>

      <div className="reading-room-body">
        <div className="shelf-column">
          <div className="shelf-stage">
            <span className="sunbeam sunbeam-one" aria-hidden="true" />
            <span className="sunbeam sunbeam-two" aria-hidden="true" />
            <p className="shelf-wall-title" aria-hidden="true">
              The Reading Hour
            </p>

            <div className={shelfState} aria-busy={shelfBusy}>
              {status === 'loading' &&
                Array.from({ length: 5 }, (_, index) => (
                  <span
                    className={`shelf-book shelf-book-placeholder placeholder-${index + 1}`}
                    key={index}
                    aria-hidden="true"
                  >
                    <span className="shelf-book-inner" />
                  </span>
                ))}

              {status === 'ready' &&
                books.map((book, index) => {
                  const isFound = foundBooks.some((item) => item.id === book.id);
                  // The flying copy takes over the moment it leaves the shelf,
                  // so the original slot empties instead of showing a ghost.
                  const isAway = flight?.book.id === book.id;
                  const classes = [
                    'shelf-book',
                    pullId === book.id ? 'is-pulling' : '',
                    isAway ? 'is-away' : '',
                    isFound ? 'is-found' : '',
                    dupeId === book.id ? 'is-dupe' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      className={classes}
                      key={book.id}
                      type="button"
                      onClick={(event) => pullBook(book, event.currentTarget)}
                      aria-label={
                        isFound
                          ? `${book.title} is already in your stack`
                          : `Pull ${book.title} by ${book.author} down to your stack`
                      }
                      data-title={book.title}
                      tabIndex={isAway ? -1 : 0}
                      style={{ '--tilt': `${(index % 3) - 1}deg` }}
                    >
                      <span className="shelf-book-inner">
                        <BookCover book={book} className="shelf-cover" />
                        <span className="shelf-spine" aria-hidden="true" />
                      </span>
                      {isFound && <span className="shelf-book-flag" aria-hidden="true" />}
                    </button>
                  );
                })}
            </div>

            <div className="shelf-plank" aria-hidden="true">
              <span className="plank-lip" />
            </div>
          </div>

          <div className="shelf-controls">
            {status === 'loading' && <p className="shelf-status">Unpacking the shelf…</p>}

            {status === 'error' && (
              <p className="shelf-status">
                The reading-room shelf could not be loaded.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStatus('loading');
                    setRetryCount((count) => count + 1);
                  }}
                >
                  Try again
                </button>
              </p>
            )}

            {status === 'ready' && books.length > 0 && (
              <p className="shelf-hint">Every book is a borrowed door.</p>
            )}

            {status === 'ready' && foundBooks.length > 0 && (
              <p className="shelf-status">
                {foundBooks.length === 1
                  ? 'One book found and waiting.'
                  : `${foundBooks.length} books found and waiting.`}
              </p>
            )}
          </div>
        </div>

        <aside className="reading-companion" aria-label="Shani and your book stack">
          <Mascot mood={mood} message={say || fallbackLine} />
          <FoundStack
            books={foundBooks}
            removingId={removingId}
            stackRef={stackRef}
            onRead={readBook}
            onRemove={removeBook}
            onClear={clearStack}
          />
        </aside>
      </div>

      {flight && (
        <div
          className={`book-flight is-${flight.phase}`}
          style={{
            left: flight.style.left,
            top: flight.style.top,
            width: flight.style.width,
            height: flight.style.height,
            '--fly-x': `${flight.dx || 0}px`,
            '--fly-y': `${flight.dy || 0}px`,
          }}
          aria-hidden="true"
        >
          <div className="flight-spread">
            <span className="flight-pages">
              <span className="flight-page-title">{flight.book.title}</span>
              <span className="flight-page-author">{flight.book.author}</span>
              <span className="flight-page-stamp">SF</span>
            </span>
            <span className="flight-cover">
              <BookCover book={flight.book} />
            </span>
          </div>
        </div>
      )}

      {openBook && <BookReader book={openBook} onClose={closeReader} />}
    </section>
  );
}

export default BookShelf;
