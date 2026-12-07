import { describe, expect, it } from 'vitest';
import { calculateAverageRating } from './reviews.service.js';

describe('calculateAverageRating', () => {
  it('returns zero with no ratings', () => {
    expect(calculateAverageRating([])).toBe(0);
  });

  it('calculates the average rating', () => {
    expect(calculateAverageRating([5, 4, 3])).toBe(4);
  });

  it('rounds to one decimal place', () => {
    expect(calculateAverageRating([5, 4])).toBe(4.5);
  });

  it('never exceeds the five-star scale', () => {
    expect(calculateAverageRating([5, 5, 5])).toBe(5);
  });
});
