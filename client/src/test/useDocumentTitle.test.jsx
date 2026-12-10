import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import useDocumentTitle from '../utils/useDocumentTitle.js';

describe('useDocumentTitle', () => {
  beforeEach(() => {
    document.title = 'Shani finds | A Little Reading Room';
  });

  it('sets the page title and restores the default title on unmount', () => {
    const { rerender, unmount } = renderHook(
      ({ title }) => useDocumentTitle(title),
      { initialProps: { title: 'Discover books' } },
    );

    expect(document.title).toBe('Discover books | Shani finds');

    rerender({ title: 'Sign in' });
    expect(document.title).toBe('Sign in | Shani finds');

    unmount();
    expect(document.title).toBe('Shani finds | A Little Reading Room');
  });
});
