import { describe, expect, it } from 'vitest';
import { formatMoney, initials, toDateTimeLocal } from '@/utils/format';

describe('format helpers', () => {
  it('renders cents as currency', () => {
    expect(formatMoney(4900)).toMatch(/49\.00/);
    expect(formatMoney(4900, false)).not.toMatch(/\.00/);
    expect(formatMoney(0)).toMatch(/0\.00/);
  });

  it('builds initials from a full name', () => {
    expect(initials('Jordan Reyes')).toBe('JR');
    expect(initials('Cher')).toBe('C');
    expect(initials('')).toBe('');
  });

  it('formats a date for a datetime-local input', () => {
    const value = toDateTimeLocal('2026-03-04T10:30:00.000Z');
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });
});
