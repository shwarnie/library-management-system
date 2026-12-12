import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBooks } from '../services/api.js';
import BookCover from './BookCover.jsx';
import BookReader from './BookReader.jsx';
import FoundStack from './FoundStack.jsx';
import Mascot from './Mascot.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const SHELF_BOOK_LIMIT = 7;

// Pointer travel before a gesture counts as a horizontal swipe instead of a tap.
const SWIPE_SLOP = 9;
const SWIPE_STEP = 56;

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

// Shortest signed distance around the carousel, so the shelf turns either way.
function carouselOffset(index, active, total) {
  if (total < 2) {
    return 0;
  }
  const half = Math.floor(total / 2);
  return (((index - active + total + half) % total) + total) % total - half;
}

function BookShelf() {
  const {
    books: foundBooks,
    addBook,
    removeBook: removeBookFromList,
    clearList,
  } = useReadingList();
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retryCount, setRetryCount] = useState(0);
  const [openBook, setOpenBook] = useState(null);
  const [pullId, setPullId] = useState(null);
  const [dupeId, setDupeId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [flight, setFlight] = useState(null);
  const [mood, setMood] = useState('idle');
  const [say, setSay] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const stackRef = useRef(null);
  const triggerRef = useRef(null);
  const timersRef = useRef([]);
  const busyRef = useRef(false);
  const moodTokenRef = useRef(0);
  const carouselRef = useRef(null);
  const activeBookRef = useRef(null);
  const dragRef = useRef({ pointerId: null, startX: 0, startY: 0, axis: null });
  const suppressClickRef = useRef(false);

  const navigate = useNavigate();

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
    addBook(book);
    setFlight(null);
    setMood('cheer');
    setSay('A lovely find!');
    busyRef.current = false;
    calmDownLater(BEAT.rest);
  }

  function pullBook(book, sourceElement) {
    if (busyRef.current || !sourceElement) {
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
      removeBookFromList(book.id);
      setRemovingId(null);
    });
  }

  function clearStack() {
    clearList();
    setMood('idle');
    setSay('');
  }

  const total = books.length;
  const active = total ? ((activeIndex % total) + total) % total : 0;
  const activeBook = total ? books[active] : null;
  const activeIsFound = Boolean(
    activeBook && foundBooks.some((item) => item.id === activeBook.id),
  );

  function turnTo(index) {
    setDragOffset(0);
    setActiveIndex(index);
  }

  function step(delta) {
    if (total < 2) {
      return;
    }
    setDragOffset(0);
    setActiveIndex((index) => (index + delta + total) % total);
  }

  function openDetails(book) {
    if (book) {
      navigate(`/books/${book.id}`);
    }
  }

  function handleBookClick(book, index) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (index === active) {
      openDetails(book);
      return;
    }
    turnTo(index);
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.axis) {
      if (Math.abs(dx) < SWIPE_SLOP && Math.abs(dy) < SWIPE_SLOP) {
        return;
      }
      // Let vertical scrolling win; only capture clearly horizontal gestures.
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'y') {
        return;
      }
      setDragging(true);
      carouselRef.current?.setPointerCapture?.(event.pointerId);
    }

    if (drag.axis !== 'x') {
      return;
    }

    setDragOffset(dx);
  }

  function handlePointerEnd(event) {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    const wasSwipe = drag.axis === 'x';
    const dx = event.clientX - drag.startX;
    dragRef.current = { pointerId: null, startX: 0, startY: 0, axis: null };

    if (!wasSwipe) {
      return;
    }

    if (carouselRef.current?.hasPointerCapture?.(event.pointerId)) {
      carouselRef.current.releasePointerCapture(event.pointerId);
    }

    suppressClickRef.current = Math.abs(dx) > SWIPE_SLOP;
    setDragging(false);
    setDragOffset(0);

    if (dx <= -SWIPE_STEP) {
      step(1);
    } else if (dx >= SWIPE_STEP) {
      step(-1);
    }
  }

  function handlePointerCancel(event) {
    if (dragRef.current.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = { pointerId: null, startX: 0, startY: 0, axis: null };
    setDragging(false);
    setDragOffset(0);
  }

  function handleCarouselKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  }

  const shelfBusy = Boolean(pullId || flight);
  const carouselState = [
    'shelf-carousel',
    dragging ? 'is-dragging' : '',
    shelfBusy ? 'is-busy' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const fallbackLine = foundBooks.length
    ? 'Happy reading!'
    : 'I can reach the high shelf for you.';
  const activeGenre = activeBook?.genre?.name || '';

  return (
    <section className="reading-room" id="reading-room" aria-labelledby="shelf-heading">
      <div className="reading-room-heading">
        <div>
          <p className="eyebrow">THE READING ROOM</p>
          <h2 id="shelf-heading">Take a book down from the shelf.</h2>
        </div>
        <p className="reading-room-note">
          Turn the shelf, then open a cover to meet it properly — or add it to your
          stack for later.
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

            <div className="shelf-carousel-wrap">
              <button
                className="shelf-arrow shelf-arrow-prev"
                type="button"
                onClick={() => step(-1)}
                disabled={total < 2}
                aria-label="Previous book"
              >
                <span aria-hidden="true">&#8249;</span>
              </button>

              <div
                className={carouselState}
                ref={carouselRef}
                style={{ '--drag': `${dragOffset}px` }}
                aria-busy={shelfBusy}
                aria-label="Bookshelf carousel"
                role="group"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerCancel}
                onKeyDown={handleCarouselKeyDown}
              >
                {status === 'loading' &&
                  Array.from({ length: 5 }, (_, index) => {
                    const offset = index - 2;
                    return (
                      <span
                        className={`shelf-book shelf-book-placeholder placeholder-${index + 1}`}
                        key={index}
                        aria-hidden="true"
                        style={{
                          '--offset': offset,
                          '--depth': Math.abs(offset),
                          '--lift': offset === 0 ? 1 : 0,
                          zIndex: 10 - Math.abs(offset),
                        }}
                      >
                        <span className="shelf-book-inner" />
                      </span>
                    );
                  })}

                {status === 'ready' &&
                  books.map((book, index) => {
                    const offset = carouselOffset(index, active, total);
                    const depth = Math.abs(offset);
                    const isActive = index === active;
                    const isFound = foundBooks.some((item) => item.id === book.id);
                    // The flying copy takes over the moment it leaves the shelf,
                    // so the original slot empties instead of showing a ghost.
                    const isAway = flight?.book.id === book.id;
                    const classes = [
                      'shelf-book',
                      isActive ? 'is-active' : '',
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
                        ref={isActive ? activeBookRef : null}
                        onClick={() => handleBookClick(book, index)}
                        aria-current={isActive ? 'true' : undefined}
                        aria-label={
                          isActive
                            ? `Open details for ${book.title} by ${book.author}`
                            : `Turn the shelf to ${book.title} by ${book.author}`
                        }
                        tabIndex={isAway ? -1 : 0}
                        style={{
                          '--offset': offset,
                          '--depth': depth,
                          '--lift': isActive ? 1 : 0,
                          '--tilt': `${((index % 3) - 1) * 0.6}deg`,
                          '--angle': `${offset * (360 / Math.max(total, 1))}deg`,
                          '--radius': isActive ? '0px' : '150px',
                          '--scale': isActive ? '1.18' : '1',
                          opacity: Math.max(0.45, 1 - depth * 0.12),
                          zIndex: isActive ? 20 : 10 - depth,
                        }}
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

              <button
                className="shelf-arrow shelf-arrow-next"
                type="button"
                onClick={() => step(1)}
                disabled={total < 2}
                aria-label="Next book"
              >
                <span aria-hidden="true">&#8250;</span>
              </button>
            </div>

            <div className="shelf-plank" aria-hidden="true">
              <span className="plank-lip" />
            </div>
          </div>

          {status === 'ready' && activeBook && (
            <div className="shelf-focus" aria-live="polite">
              <div className="shelf-focus-copy">
                <p className="shelf-focus-title">{activeBook.title}</p>
                <p className="shelf-focus-author">
                  by {activeBook.author}
                  {activeGenre ? ` · ${activeGenre}` : ''}
                  {` · ${active + 1} of ${total}`}
                </p>
              </div>
              <div className="shelf-focus-actions">
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => pullBook(activeBook, activeBookRef.current)}
                  disabled={shelfBusy || activeIsFound}
                >
                  {activeIsFound ? 'In your stack' : 'Add to collection'}
                </button>
                <Link className="button button-secondary" to={`/books/${activeBook.id}`}>
                  Details
                </Link>
              </div>
            </div>
          )}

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
