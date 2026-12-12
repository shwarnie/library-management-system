import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SpaceBookingPage from '../pages/SpaceBookingPage.jsx';

vi.mock('../services/api.js', () => ({
  getSpaces: vi.fn().mockResolvedValue([
    { id: 1, name: 'Quiet Study Room', capacity: 4 },
  ]),
  getAvailableSpaces: vi.fn().mockResolvedValue([]),
  createSpaceBooking: vi.fn(),
}));

describe('SpaceBookingPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects an end time that is not later than the start time', async () => {
    render(<SpaceBookingPage />);

    fireEvent.change(screen.getByLabelText('What date would you like to book?'), {
      target: { value: '2026-12-10' },
    });
    fireEvent.change(screen.getByLabelText('What time would you like to start?'), {
      target: { value: '14:00' },
    });
    fireEvent.change(screen.getByLabelText('What time would you like to finish?'), {
      target: { value: '13:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Find Available Spaces' }));

    expect(screen.getByRole('alert')).toHaveTextContent('End time must be later');
  });
});