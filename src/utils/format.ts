/** Formatting helpers shared by every view. */

const currency = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const currencyWithCents = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
});

export const formatMoney = (cents: number, showCents = true): string =>
  (showCents ? currencyWithCents : currency).format((cents ?? 0) / 100);

export const formatDate = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

export const formatTime = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : '—';

export const formatDateTime = (value?: string | null): string =>
  value ? `${formatDate(value)}, ${formatTime(value)}` : '—';

export const formatWeekday = (value?: string | null): string =>
  value ? new Date(value).toLocaleDateString(undefined, { weekday: 'short' }) : '—';

/** Human friendly distance from now, e.g. "in 3 days" or "2 hours ago". */
export const formatRelative = (value?: string | null): string => {
  if (!value) return '—';
  const diffMs = new Date(value).getTime() - Date.now();
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['minute', 60_000],
    ['hour', 3_600_000],
    ['day', 86_400_000],
    ['week', 604_800_000],
  ];

  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  let [unit, ms] = units[0];
  for (const [nextUnit, nextMs] of units) {
    if (Math.abs(diffMs) >= nextMs) [unit, ms] = [nextUnit, nextMs];
  }
  return formatter.format(Math.round(diffMs / ms), unit);
};

/** `2026-09-17T18:30:00.000Z` -> `2026-09-17T18:30` for datetime-local inputs. */
export const toDateTimeLocal = (value?: string | null): string => {
  const date = value ? new Date(value) : new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export const initials = (fullName: string): string =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
