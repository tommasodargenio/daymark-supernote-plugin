import {formatDate, formatStamp, formatTime} from '../formatStamp';
import {DEFAULT_SETTINGS} from '../../settings/types';

// 2 Dec 2026, 09:05:07 local time
const d = new Date(2026, 11, 2, 9, 5, 7);

describe('formatDate', () => {
  it('formats day-month-year with 4-digit year (EU default)', () => {
    expect(formatDate(d, {dateOrder: 'DMY', yearDigits: 4, separator: '-'})).toBe('2-12-2026');
  });

  it('formats month-day-year with 2-digit year and slash (US)', () => {
    expect(formatDate(d, {dateOrder: 'MDY', yearDigits: 2, separator: '/'})).toBe('12/2/26');
  });

  it('keeps a single space separator', () => {
    expect(formatDate(d, {dateOrder: 'DMY', yearDigits: 4, separator: ' '})).toBe('2 12 2026');
  });

  it('pads a 2-digit year in the 2000s', () => {
    expect(formatDate(new Date(2005, 0, 3), {dateOrder: 'DMY', yearDigits: 2, separator: '-'})).toBe(
      '3-1-05',
    );
  });

  const base = {dateOrder: 'DMY' as const, yearDigits: 4 as const, separator: '-' as const};

  it('number month is the default and has no leading zero', () => {
    expect(formatDate(new Date(2026, 0, 2), {...base, month: 'number'})).toBe('2-1-2026');
  });

  it('short month name, day first', () => {
    expect(formatDate(d, {...base, month: 'short'})).toBe('2-Dec-2026');
  });

  it('long month name, month first, space separator', () => {
    expect(formatDate(d, {...base, dateOrder: 'MDY', separator: ' ', month: 'long'})).toBe('December 2 2026');
  });

  it('short month with 2-digit year', () => {
    expect(formatDate(d, {...base, yearDigits: 2, month: 'short'})).toBe('2-Dec-26');
  });

  it('names every month correctly', () => {
    const short = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const long = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
      'September', 'October', 'November', 'December'];
    for (let m = 0; m < 12; m++) {
      const day = new Date(2026, m, 15);
      expect(formatDate(day, {...base, month: 'short'})).toBe(`15-${short[m]}-2026`);
      expect(formatDate(day, {...base, month: 'long'})).toBe(`15-${long[m]}-2026`);
    }
  });
});

describe('formatTime', () => {
  it('24h just after midnight is 0:07', () => {
    expect(formatTime(new Date(2026, 0, 1, 0, 7, 0), {clock: '24h', seconds: false})).toBe('0:07');
  });


  it('24h without seconds: no leading zero on the hour', () => {
    expect(formatTime(d, {clock: '24h', seconds: false})).toBe('9:05');
  });

  it('24h with seconds', () => {
    expect(formatTime(d, {clock: '24h', seconds: true})).toBe('9:05:07');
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
    expect(formatStamp(d, DEFAULT_SETTINGS)).toEqual({date: '2-Dec-2026', time: null});
  });

  it('returns date and time when time is on', () => {
    expect(formatStamp(d, {...DEFAULT_SETTINGS, showTime: true})).toEqual({
      date: '2-Dec-2026',
      time: '9:05',
    });
  });
});
