interface GoogleBooksResponse {
  items?: Array<{
    volumeInfo?: {
      imageLinks?: {
        thumbnail?: string;
      };
    };
  }>;
}

export async function findCoverUrl(isbn: string): Promise<string | null> {
  if (typeof isbn !== 'string') {
    return null;
  }

  const cleanedIsbn = isbn.replace(/[-\s]/g, '');
  if (!cleanedIsbn) {
    return null;
  }

  const openLibraryUrl = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanedIsbn)}-L.jpg?default=false`;
  let openLibraryResponse: Response | null = null;
  try {
    openLibraryResponse = await fetch(openLibraryUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    openLibraryResponse = null;
  }

  if (openLibraryResponse?.status === 200) {
    return openLibraryUrl;
  }

  try {
    const googleBooksUrl = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(cleanedIsbn)}`;
    const response = await fetch(googleBooksUrl);
    if (!response.ok) {
      return null;
    }

    const result = (await response.json()) as GoogleBooksResponse;
    const thumbnail = result.items?.[0]?.volumeInfo?.imageLinks?.thumbnail;
    if (!thumbnail) {
      return null;
    }

    return thumbnail.replace(/^http:/i, 'https:');
  } catch {
    return null;
  }
}
