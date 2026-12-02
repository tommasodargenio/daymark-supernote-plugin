import {formatDate, formatStamp, formatTime} from '../formatStamp';
import {DEFAULT_SETTINGS} from '../../settings/types';

// 2 Dec 2026, 09:05:07 local time
const d = new Date(2026, 11, 2, 9, 5, 7);

describe('formatDate', () => {
  it('formats day-month-year with 4-digit year (EU default)', () => {
    expect(formatDate(d, {dateOrder: 'DMY', yearDigits: 4, separator: '-'})).toBe('02-12-2026');
  });

  it('formats month-day-year with 2-digit year and slash (US)', () => {
    expect(formatDate(d, {dateOrder: 'MDY', yearDigits: 2, separator: '/'})).toBe('12/02/26');
  });

  it('keeps a single space separator', () => {
    expect(formatDate(d, {dateOrder: 'DMY', yearDigits: 4, separator: ' '})).toBe('02 12 2026');
  });

  it('pads a 2-digit year in the 2000s', () => {
    expect(formatDate(new Date(2005, 0, 3), {dateOrder: 'DMY', yearDigits: 2, separator: '-'})).toBe(
      '03-01-05',
    );
  });
});

describe('formatTime', () => {
  it('24h without seconds pads hour and minute', () => {
    expect(formatTime(d, {clock: '24h', seconds: false})).toBe('09:05');
  });

  it('24h with seconds', () => {
    expect(formatTime(d, {clock: '24h', seconds: true})).toBe('09:05:07');
  });

  it('12h does not pad the hour and adds AM', () => {
    expect(formatTime(d, {clock: '12h', seconds: false})).toBe('9:05 AM');
  });

  it('12h midnight is 12 AM', () => {
    expect(formatTime(new Date(2026, 0, 1, 0, 0, 0), {clock: '12h', seconds: false})).toBe('12:00 AM');
  });

  it('12h noon is 12 PM', () => {
    expect(formatTime(new Date(2026, 0, 1, 12, 0, 0), {clock: '12h', seconds: false})).toBe('12:00 PM');
  });

  it('12h end of day with seconds', () => {
    expect(formatTime(new Date(2026, 0, 1, 23, 59, 59), {clock: '12h', seconds: true})).toBe('11:59:59 PM');
  });

  it('24h end of day with seconds', () => {
    expect(formatTime(new Date(2026, 0, 1, 23, 59, 59), {clock: '24h', seconds: true})).toBe('23:59:59');
  });
});

describe('formatStamp', () => {
  it('returns no time when time is off (defaults)', () => {
    expect(formatStamp(d, DEFAULT_SETTINGS)).toEqual({date: '02-12-2026', time: null});
  });

  it('returns date and time when time is on', () => {
    expect(formatStamp(d, {...DEFAULT_SETTINGS, showTime: true})).toEqual({
      date: '02-12-2026',
      time: '09:05',
    });
  });
});
