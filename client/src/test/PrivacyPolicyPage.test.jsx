import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App.jsx';

describe('Privacy policy route', () => {
  it('renders the policy from the footer link', () => {
    render(
      <MemoryRouter initialEntries={['/privacy-policy']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Privacy policy', level: 1 }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Privacy policy | Shani finds');
  });
});
