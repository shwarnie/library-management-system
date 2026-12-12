import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBooks } from '../services/api.js';
import BookCover from './BookCover.jsx';
import './InteractiveBookshelf.css';

const COPIES = 3;

function wrapIndex(value, total) {
  if (total <= 0) return 0;
  let result = value % total;
  if (result < 0) result += total;
  return result;
}

function smoothstep(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

function InteractiveBookshelf() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const probeRef = useRef(null);
  const tapeRefs = useRef([]);
  const rafRef = useRef(0);
  const lastTimeRef = useRef(0);
  const sRef = useRef(0);
  const targetRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, target: 0 });
  const hoverRef = useRef(-1);
  const liftRef = useRef([]);
  const wheelTimerRef = useRef(0);
  const suppressClickRef = useRef(false);

  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [H, setH] = useState(220);
  const [genre, setGenre] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    getBooks({}, { signal: controller.signal })
      .then((fetched) => {
        setBooks(fetched.slice(0, 12));
        setStatus('ready');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [retry]);

  const genres = useMemo(() => {
    const names = new Set();
    books.forEach((book) => {
      if (book.genre?.name) names.add(book.genre.name);
    });
    return Array.from(names);
  }, [books]);

  const filteredBooks = useMemo(() => {
    if (!genre) return books;
    return books.filter((book) => book.genre?.name === genre);
  }, [books, genre]);

  const count = filteredBooks.length;
  const totalTapes = count * COPIES;

  useEffect(() => {
    if (probeRef.current) {
      const measured = probeRef.current.getBoundingClientRect().height;
      if (measured > 0) setH(measured);
    }
    const handleResize = () => {
      if (probeRef.current) {
        const measured = probeRef.current.getBoundingClientRect().height;
        if (measured > 0) setH(measured);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (count === 0) return;
    sRef.current = count;
    targetRef.current = count;
    setActiveIndex(0);
    liftRef.current = new Array(totalTapes).fill(0);
  }, [count, totalTapes]);

  const ws = H * 0.169;
  const d = H * 0.527;
  const gap = H * 0.03;
  const step = ws + gap;

  const updateTransforms = useCallback(() => {
    const container = containerRef.current;
    if (!container || count === 0) return;
    const W = container.getBoundingClientRect().width;
    const s = sRef.current;
    const T = targetRef.current;

    for (let v = 0; v < totalTapes; v += 1) {
      const node = tapeRefs.current[v];
      if (!node) continue;

      let r = v - s;
      r = ((r % totalTapes) + totalTapes) % totalTapes;
      if (r > totalTapes / 2) r -= totalTapes;

      const absR = Math.abs(r);
      const B =
        absR < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
      const x = r * step + (d - ws + 1.6 * gap) * B;

      if (Math.abs(x) > W / 2 + 1.5 * d) {
        node.style.visibility = 'hidden';
        continue;
      }
      node.style.visibility = 'visible';

      const opennessInput = Math.max(0, 1 - absR);
      const o = smoothstep(opennessInput);
      const liftTarget = hoverRef.current === v && absR > 0.5 ? 1 : 0;
      const currentLift = liftRef.current[v] || 0;
      const liftEase = 1 - Math.exp(-12 * (1 / 60));
      liftRef.current[v] = currentLift + (liftTarget - currentLift) * liftEase;

      const tiltY = 0;
      const tiltX = 0;
      const rotateY = -90 * o + tiltY * o;
      const rotateX = tiltX * o;
      const rotateZ = -4.5 * o;
      const translateZ = o * 0.2 * H;
      const translateY = -o * 0.025 * H - liftRef.current[v] * 0.045 * H;

      node.style.transform = `translate3d(${x}px, ${translateY}px, ${translateZ}px) rotateZ(${rotateZ}deg) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      node.style.zIndex = String(Math.round(100 - absR * 4));
      node.style.setProperty('--shade-spine', String(o * 0.55));
      node.style.setProperty('--shade-cover', String((1 - o) * 0.5));
    }

    const nextActive = wrapIndex(Math.round(s), count);
    if (nextActive !== activeIndex) {
      setActiveIndex(nextActive);
    }
  }, [count, totalTapes, step, d, ws, gap, H, activeIndex]);

  useEffect(() => {
    if (count === 0) return undefined;
    const loop = (time) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000);
      lastTimeRef.current = time;

      const k = isDragging ? 18 : reducedMotion ? 100 : 5.2;
      const diff = targetRef.current - sRef.current;
      const ease = 1 - Math.exp(-k * dt);
      sRef.current += diff * ease;
      if (Math.abs(diff) < 1e-4) sRef.current = targetRef.current;

      if (sRef.current > count * 4) {
        sRef.current -= count * 4;
        targetRef.current -= count * 4;
      }
      if (sRef.current < -count * 4) {
        sRef.current += count * 4;
        targetRef.current += count * 4;
      }

      updateTransforms();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [count, isDragging, reducedMotion, updateTransforms]);

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    draggingRef.current = false;
    dragStartRef.current = { x: event.clientX, target: targetRef.current };
    stageRef.current?.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const start = dragStartRef.current;
    const dx = event.clientX - start.x;
    if (!draggingRef.current && Math.abs(dx) > 5) {
      draggingRef.current = true;
      setIsDragging(true);
      suppressClickRef.current = true;
    }
    if (draggingRef.current) {
      targetRef.current = start.target - dx / step;
    }
  };

  const handlePointerUp = (event) => {
    if (stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
    if (draggingRef.current) {
      targetRef.current = Math.round(targetRef.current);
      draggingRef.current = false;
      setIsDragging(false);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  };

  const handlePointerCancel = () => {
    if (draggingRef.current) {
      targetRef.current = Math.round(targetRef.current);
      draggingRef.current = false;
      setIsDragging(false);
      suppressClickRef.current = false;
    }
  };

  const handleTapeClick = (virtualIndex) => {
    if (suppressClickRef.current) return;
    const r = virtualIndex - sRef.current;
    const wrapped = ((r % totalTapes) + totalTapes) % totalTapes;
    const relative = wrapped > totalTapes / 2 ? wrapped - totalTapes : wrapped;
    if (Math.abs(relative) < 0.5) {
      const book = filteredBooks[activeIndex];
      if (book) navigate(`/books/${book.id}`);
      return;
    }
    targetRef.current = Math.round(targetRef.current + relative);
  };

  const handleTapeDoubleClick = (virtualIndex) => {
    const r = virtualIndex - sRef.current;
    const wrapped = ((r % totalTapes) + totalTapes) % totalTapes;
    const relative = wrapped > totalTapes / 2 ? wrapped - totalTapes : wrapped;
    if (Math.abs(relative) < 0.5) {
      const book = filteredBooks[activeIndex];
      if (book) navigate(`/books/${book.id}`);
    }
  };

  const handleWheel = (event) => {
    if (event.defaultPrevented) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    targetRef.current += (delta / step) * 0.5;
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      targetRef.current = Math.round(targetRef.current);
    }, 160);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      targetRef.current = Math.round(targetRef.current) - 1;
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      targetRef.current = Math.round(targetRef.current) + 1;
    } else if (event.key === 'Enter') {
      const book = filteredBooks[activeIndex];
      if (book) navigate(`/books/${book.id}`);
    }
  };

  const handleHoverEnter = (virtualIndex) => {
    hoverRef.current = virtualIndex;
  };

  const handleHoverLeave = () => {
    hoverRef.current = -1;
  };

  const activeBook = count > 0 ? filteredBooks[activeIndex] : null;

  if (status === 'loading') {
    return (
      <section className="ibs" aria-label="Featured books">
        <p className="ibs-status">Loading books…</p>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="ibs" aria-label="Featured books">
        <p className="ibs-status">
          Could not load books.{' '}
          <button type="button" onClick={() => setRetry((value) => value + 1)}>
            Try again
          </button>
        </p>
      </section>
    );
  }

  if (count === 0) {
    return (
      <section className="ibs" aria-label="Featured books">
        <p className="ibs-status">No books available yet.</p>
      </section>
    );
  }

  return (
    <section className="ibs" aria-label="Featured books">
      <div className="ibs-header">
        <p className="ibs-eyebrow">FEATURED BOOKS</p>
        <h2 className="ibs-title">Take a book from the shelf.</h2>
      </div>

      <div className="ibs-filters" role="tablist" aria-label="Genre filters">
        <button
          type="button"
          className={`ibs-filter ${genre === '' ? 'is-active' : ''}`}
          onClick={() => setGenre('')}
        >
          All Books
        </button>
        {genres.map((name) => (
          <button
            type="button"
            key={name}
            className={`ibs-filter ${genre === name ? 'is-active' : ''}`}
            onClick={() => setGenre(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="ibs-stage-wrap">
        <button
          type="button"
          className="ibs-arrow ibs-arrow-prev"
          aria-label="Previous book"
          onClick={() => {
            targetRef.current = Math.round(targetRef.current) - 1;
          }}
        >
          ‹
        </button>

        <div
          className="ibs-stage"
          ref={stageRef}
          style={{
            '--H': `${H}px`,
            '--ws': `${ws}px`,
            '--d': `${d}px`,
            '--gap': `${gap}px`,
          }}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onWheel={handleWheel}
          onKeyDown={handleKeyDown}
          aria-label="Bookshelf"
        >
          <span ref={probeRef} className="ibs-probe" aria-hidden="true" />
          {Array.from({ length: totalTapes }, (_, virtualIndex) => {
            const book = filteredBooks[virtualIndex % count];
            return (
              <div
                key={virtualIndex}
                className="ibs-tape"
                ref={(node) => {
                  tapeRefs.current[virtualIndex] = node;
                }}
                onPointerEnter={() => handleHoverEnter(virtualIndex)}
                onPointerLeave={handleHoverLeave}
                onClick={() => handleTapeClick(virtualIndex)}
                onDoubleClick={() => handleTapeDoubleClick(virtualIndex)}
              >
                <div className="ibs-face ibs-spine">
                  <span className="ibs-spine-title">{book.title}</span>
                  <span className="ibs-spine-author">{book.author}</span>
                </div>
                <div className="ibs-face ibs-cover">
                  <BookCover book={book} className="ibs-cover-image" />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="ibs-arrow ibs-arrow-next"
          aria-label="Next book"
          onClick={() => {
            targetRef.current = Math.round(targetRef.current) + 1;
          }}
        >
          ›
        </button>
      </div>

      {activeBook && (
        <div className="ibs-caption" aria-live="polite">
          <p className="ibs-caption-title">{activeBook.title}</p>
          <p className="ibs-caption-author">
            {activeBook.author}
            {activeBook.genre?.name ? ` · ${activeBook.genre.name}` : ''}
          </p>
          <p className="ibs-caption-availability">
            {typeof activeBook.availableCopies === 'number'
              ? `${activeBook.availableCopies} of ${activeBook.totalCopies} available`
              : 'Availability on request'}
          </p>
          <button
            type="button"
            className="ibs-details-button"
            onClick={() => navigate(`/books/${activeBook.id}`)}
          >
            View Book Details
          </button>
        </div>
      )}
    </section>
  );
}

export default InteractiveBookshelf;
