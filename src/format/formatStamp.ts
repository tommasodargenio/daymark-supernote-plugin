import type {Settings} from '../settings/types';

export interface Stamp {
  date: string;
  /** null when the time is turned off */
  time: string | null;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const MONTHS_SHORT = MONTHS_LONG.map(m => m.slice(0, 3));

/**
 * Date in device local time, no leading zeros on day or month:
 * 2-12-2026 (DMY), 12/2/26 (MDY, 2-digit year), 2-Dec-2026 (short month name).
 */
export function formatDate(
  d: Date,
  s: Pick<Settings, 'dateOrder' | 'yearDigits' | 'separator'> & {
    month?: Settings['month'];
  },
): string {
  const day = String(d.getDate());
  const m = d.getMonth();
  const month =
    s.month === 'short'
      ? MONTHS_SHORT[m]
      : s.month === 'long'
      ? MONTHS_LONG[m]
      : String(m + 1);
  const year =
    s.yearDigits === 4 ? String(d.getFullYear()) : pad2(d.getFullYear() % 100);
  const parts = s.dateOrder === 'DMY' ? [day, month, year] : [month, day, year];
  return parts.join(s.separator);
}

/** Time in device local time, no leading zero on the hour: H:mm[:ss] (24h) or h:mm[:ss] AM|PM (12h). */
export function formatTime(
  d: Date,
  s: Pick<Settings, 'clock' | 'seconds'>,
): string {
  const h = d.getHours();
  const rest =
    pad2(d.getMinutes()) + (s.seconds ? ':' + pad2(d.getSeconds()) : '');
  if (s.clock === '24h') {
    return `${h}:${rest}`;
  }
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${rest} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatStamp(d: Date, s: Settings): Stamp {
  return {date: formatDate(d, s), time: s.showTime ? formatTime(d, s) : null};
}
