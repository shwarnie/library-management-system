import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T00:00:00.000Z');

  it('returns zero when returned on the due date', () => {
    expect(calculateFine(dueDate, dueDate)).toBe(0);
  });

  it('returns zero when returned before the due date', () => {
    expect(calculateFine(dueDate, new Date('2026-01-09T00:00:00.000Z'))).toBe(0);
  });

  it('charges 10 for one day late', () => {
    expect(calculateFine(dueDate, new Date('2026-01-11T00:00:00.000Z'))).toBe(10);
  });

  it('charges 30 for three days late', () => {
    expect(calculateFine(dueDate, new Date('2026-01-13T00:00:00.000Z'))).toBe(30);
  });

  it('uses a custom daily rate', () => {
    expect(calculateFine(dueDate, new Date('2026-01-12T00:00:00.000Z'), 25)).toBe(50);
  });
});
