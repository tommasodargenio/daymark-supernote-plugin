import type {Settings} from '../settings/types';

export interface Stamp {
  date: string;
  /** null when the time is turned off */
  time: string | null;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Date in device local time, e.g. 02-12-2026 (DMY) or 12/02/26 (MDY, 2-digit year). */
export function formatDate(
  d: Date,
  s: Pick<Settings, 'dateOrder' | 'yearDigits' | 'separator'>,
): string {
  const day = pad2(d.getDate());
  const month = pad2(d.getMonth() + 1);
  const year = s.yearDigits === 4 ? String(d.getFullYear()) : pad2(d.getFullYear() % 100);
  const parts = s.dateOrder === 'DMY' ? [day, month, year] : [month, day, year];
  return parts.join(s.separator);
}

/** Time in device local time: HH:mm[:ss] (24h) or h:mm[:ss] AM|PM (12h). */
export function formatTime(d: Date, s: Pick<Settings, 'clock' | 'seconds'>): string {
  const h = d.getHours();
  const rest = pad2(d.getMinutes()) + (s.seconds ? ':' + pad2(d.getSeconds()) : '');
  if (s.clock === '24h') {
    return `${pad2(h)}:${rest}`;
  }
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${rest} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatStamp(d: Date, s: Settings): Stamp {
  return {date: formatDate(d, s), time: s.showTime ? formatTime(d, s) : null};
}
