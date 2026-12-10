import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findCoverUrl } from './cover-lookup.js';

const fetchMock = vi.fn<typeof fetch>();

describe('findCoverUrl', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the Open Library cover when its HEAD request succeeds', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));

    await expect(findCoverUrl('978-0 385-47454-2')).resolves.toBe(
      'https://covers.openlibrary.org/b/isbn/9780385474542-L.jpg?default=false',
    );
    expect(fetchMock).toHaveBeenCalledWith(
      'https://covers.openlibrary.org/b/isbn/9780385474542-L.jpg?default=false',
      { method: 'HEAD', signal: expect.any(AbortSignal) },
    );
  });

  it('falls back to the first Google Books thumbnail and upgrades HTTP', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(
        Response.json({
          items: [
            {
              volumeInfo: {
                imageLinks: { thumbnail: 'http://books.example/cover.jpg' },
              },
            },
          ],
        }),
      );

    await expect(findCoverUrl('978-0385474542')).resolves.toBe(
      'https://books.example/cover.jpg',
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://www.googleapis.com/books/v1/volumes?q=isbn:9780385474542',
    );
  });

  it('returns null when both providers fail', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new Error('Network unavailable'));

    await expect(findCoverUrl('9780385474542')).resolves.toBeNull();
  });
});
