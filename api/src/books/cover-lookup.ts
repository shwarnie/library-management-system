interface CoverLookupInput {
  isbn?: string;
  isbn10?: string;
  isbn13?: string;
  title?: string;
  author?: string;
  openLibraryId?: string;
  editionId?: string;
  olid?: string;
}

interface GoogleBooksResponse {
  items?: Array<{
    volumeInfo?: {
      imageLinks?: {
        thumbnail?: string;
      };
      title?: string;
      authors?: string[];
    };
  }>;
}

interface OpenLibrarySearchDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  key?: string;
  isbn?: string[];
}

interface OpenLibrarySearchResponse {
  docs?: OpenLibrarySearchDoc[];
}

function normalizeInput(
  input: unknown,
  titleArg?: string,
  authorArg?: string,
): CoverLookupInput {
  if (typeof input === 'string') {
    // Backwards-compatible positional form: findCoverUrl(isbn, title, author)
    return { isbn: input, title: titleArg, author: authorArg };
  }

  if (input && typeof input === 'object') {
    const record = input as Record<string, unknown>;
    return {
      isbn:
        typeof record.isbn === 'string' ? record.isbn : undefined,
      isbn10:
        typeof record.isbn10 === 'string' ? record.isbn10 : undefined,
      isbn13:
        typeof record.isbn13 === 'string' ? record.isbn13 : undefined,
      title:
        typeof record.title === 'string'
          ? record.title
          : typeof titleArg === 'string'
            ? titleArg
            : undefined,
      author:
        typeof record.author === 'string'
          ? record.author
          : typeof authorArg === 'string'
            ? authorArg
            : undefined,
      openLibraryId:
        typeof record.openLibraryId === 'string'
          ? record.openLibraryId
          : undefined,
      editionId:
        typeof record.editionId === 'string' ? record.editionId : undefined,
      olid:
        typeof record.olid === 'string' ? record.olid : undefined,
    };
  }

  return { title: titleArg, author: authorArg };
}

function cleanIsbn(value: string | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const cleaned = value.replace(/[-\s]/g, '');
  return cleaned || null;
}

function isIsbn13(value: string): boolean {
  return value.length === 13;
}

function isIsbn10(value: string): boolean {
  return value.length === 10;
}

function openLibraryCoverUrlByIsbn(isbn: string): string {
  return `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg?default=false`;
}

function openLibraryCoverUrlByOlid(olid: string): string {
  return `https://covers.openlibrary.org/b/olid/${encodeURIComponent(olid)}-L.jpg?default=false`;
}

function openLibraryCoverUrlByCoverId(coverId: number): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
}

async function checkOpenLibraryIsbn(isbn: string): Promise<string | null> {
  const url = openLibraryCoverUrlByIsbn(isbn);
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 200) {
      return url;
    }
  } catch {
    // Ignore and continue with the next source.
  }
  return null;
}

async function checkOpenLibraryOlid(olid: string): Promise<string | null> {
  const url = openLibraryCoverUrlByOlid(olid);
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 200) {
      return url;
    }
  } catch {
    // Ignore and continue with the next source.
  }
  return null;
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function titleMatches(found: string | undefined, wanted: string): boolean {
  if (!found || !wanted) {
    return true;
  }
  const foundNormalized = normalizeText(found);
  const wantedNormalized = normalizeText(wanted);
  return (
    foundNormalized.includes(wantedNormalized) ||
    wantedNormalized.includes(foundNormalized)
  );
}

function authorMatches(found: string[] | undefined, wanted: string): boolean {
  if (!found || found.length === 0 || !wanted) {
    return true;
  }
  const wantedNormalized = normalizeText(wanted);
  return found.some((name) =>
    normalizeText(name).includes(wantedNormalized) ||
    wantedNormalized.includes(normalizeText(name)),
  );
}

async function searchOpenLibraryByTitleAuthor(
  title: string,
  author: string,
): Promise<string | null> {
  const params = new URLSearchParams();
  if (title.trim()) {
    params.set('title', title.trim());
  }
  if (author.trim()) {
    params.set('author', author.trim());
  }
  params.set('limit', '5');

  const url = `https://openlibrary.org/search.json?${params.toString()}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      return null;
    }
    const result = (await response.json()) as OpenLibrarySearchResponse;
    const docs = Array.isArray(result.docs) ? result.docs : [];
    for (const doc of docs) {
      if (!titleMatches(doc.title, title)) {
        continue;
      }
      if (!authorMatches(doc.author_name, author)) {
        continue;
      }
      if (typeof doc.cover_i === 'number') {
        return openLibraryCoverUrlByCoverId(doc.cover_i);
      }
      // Fall back to the first ISBN exposed by the search result.
      const isbn = Array.isArray(doc.isbn) ? doc.isbn[0] : undefined;
      if (isbn) {
        const cleaned = cleanIsbn(isbn);
        if (cleaned) {
          const checked = await checkOpenLibraryIsbn(cleaned);
          if (checked) {
            return checked;
          }
        }
      }
    }
  } catch {
    // Ignore and continue with the next source.
  }
  return null;
}

async function searchGoogleBooks(
  isbn: string | null,
  title: string,
  author: string,
): Promise<string | null> {
  let query: string;
  if (isbn) {
    query = `isbn:${encodeURIComponent(isbn)}`;
  } else {
    const parts: string[] = [];
    if (title.trim()) {
      parts.push(`intitle:${encodeURIComponent(title.trim())}`);
    }
    if (author.trim()) {
      parts.push(`inauthor:${encodeURIComponent(author.trim())}`);
    }
    if (parts.length === 0) {
      return null;
    }
    query = parts.join('+');
  }

  const url = `https://www.googleapis.com/books/v1/volumes?q=${query}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const result = (await response.json()) as GoogleBooksResponse;
    const items = Array.isArray(result.items) ? result.items : [];
    for (const item of items) {
      const volume = item.volumeInfo;
      if (!volume?.imageLinks?.thumbnail) {
        continue;
      }
      // Basic verification for title/author searches.
      if (!isbn) {
        if (!titleMatches(volume.title, title)) {
          continue;
        }
        if (
          Array.isArray(volume.authors) &&
          volume.authors.length > 0 &&
          !authorMatches(volume.authors, author)
        ) {
          continue;
        }
      }
      return volume.imageLinks.thumbnail.replace(/^http:/i, 'https:');
    }
  } catch {
    // Ignore and continue.
  }
  return null;
}

export async function findCoverUrl(
  input: unknown,
  titleArg?: string,
  authorArg?: string,
): Promise<string | null> {
  const normalized = normalizeInput(input, titleArg, authorArg);

  // Collect ISBNs in priority order: ISBN-13, ISBN-10, then any generic ISBN.
  const isbns: string[] = [];
  const isbn13 = cleanIsbn(normalized.isbn13);
  const isbn10 = cleanIsbn(normalized.isbn10);
  const genericIsbn = cleanIsbn(normalized.isbn);

  if (isbn13 && isIsbn13(isbn13)) {
    isbns.push(isbn13);
  }
  if (isbn10 && isIsbn10(isbn10)) {
    isbns.push(isbn10);
  }
  if (genericIsbn && !isbns.includes(genericIsbn)) {
    if (isIsbn13(genericIsbn)) {
      isbns.unshift(genericIsbn);
    } else {
      isbns.push(genericIsbn);
    }
  }

  // 1 & 2. ISBN lookups against Open Library.
  for (const isbn of isbns) {
    const found = await checkOpenLibraryIsbn(isbn);
    if (found) {
      return found;
    }
  }

  // 3. Open Library edition identifier.
  const olid =
    normalized.olid || normalized.openLibraryId || normalized.editionId;
  if (olid) {
    const found = await checkOpenLibraryOlid(olid);
    if (found) {
      return found;
    }
  }

  const title = normalized.title?.trim() || '';
  const author = normalized.author?.trim() || '';

  // 4. Search using title and author (Open Library first).
  if (title) {
    const found = await searchOpenLibraryByTitleAuthor(title, author);
    if (found) {
      return found;
    }
  }

  // 5. Google Books fallback, ISBN first then title/author.
  for (const isbn of isbns) {
    const found = await searchGoogleBooks(isbn, title, author);
    if (found) {
      return found;
    }
  }
  if (title) {
    const found = await searchGoogleBooks(null, title, author);
    if (found) {
      return found;
    }
  }

  return null;
}
