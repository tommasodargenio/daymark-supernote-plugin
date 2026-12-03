import {DEFAULT_SETTINGS, FONT_SIZES} from '../types';
import {formatStamp} from '../../format/formatStamp';

describe('first-run defaults', () => {
  it('date: DD-MM, long year, short month name, "-" separator; time off; heading on the date, gray-white', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      position: 'TL',
      dateOrder: 'DMY',
      yearDigits: 4,
      month: 'short',
      separator: '-',
      showTime: false,
      heading: 'date',
      headingStyle: 2,
    });
  });

  it('time, once switched on: 24h, no seconds, right of the date', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({clock: '24h', seconds: false, timePlacement: 'right'});
  });

  it('text: size 36, not bold, not italic', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({fontSize: 36, bold: false, italic: false});
  });

  it('sizes are the ones the device text box offers', () => {
    expect(FONT_SIZES).toEqual([36, 40, 44, 49, 52, 68, 72, 86]);
  });

  it('first insert reads like 3-Dec-2026', () => {
    expect(formatStamp(new Date(2026, 11, 3, 9, 5), DEFAULT_SETTINGS)).toEqual({date: '3-Dec-2026', time: null});
  });
});
