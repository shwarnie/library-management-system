import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SpaceBookingPage from '../pages/SpaceBookingPage.jsx';

vi.mock('../services/api.js', () => ({
  getSpaces: vi.fn().mockResolvedValue([
    { id: 1, name: 'Quiet Study Room', capacity: 4 },
  ]),
  createSpaceBooking: vi.fn(),
}));

describe('SpaceBookingPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects an end time that is not later than the start time', async () => {
    render(<SpaceBookingPage />);
    await waitFor(() => expect(screen.getByRole('option', { name: 'Quiet Study Room' })).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText('Study space'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-10' } });
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '13:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Book this space' }));

    expect(screen.getByRole('alert')).toHaveTextContent('End time must be later');
  });
});
