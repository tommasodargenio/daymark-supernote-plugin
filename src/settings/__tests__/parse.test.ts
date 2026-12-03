import {parseSettings} from '../parse';
import {DEFAULT_SETTINGS, FONT_SIZES} from '../types';

describe('parseSettings', () => {
  it('undefined → defaults', () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  it('non-object → defaults', () => {
    expect(parseSettings('garbage')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings([1, 2])).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid values', () => {
    expect(parseSettings({...DEFAULT_SETTINGS, position: 'BR', clock: '12h'})).toEqual({
      ...DEFAULT_SETTINGS,
      position: 'BR',
      clock: '12h',
    });
  });

  it('a full non-default settings object round-trips', () => {
    const all = {
      version: 1,
      position: 'DRAG',
      dateOrder: 'MDY',
      yearDigits: 2,
      separator: ' ',
      month: 'long',
      showTime: true,
      clock: '12h',
      seconds: true,
      timePlacement: 'right',
      heading: 'time',
      headingStyle: 4,
      fontSize: 72,
      bold: true,
      italic: true,
    };
    expect(parseSettings(all)).toEqual(all);
  });

  it('wrong types or unknown values fall back per field', () => {
    // A saved file without a valid month keeps the number month it always showed.
    expect(parseSettings({yearDigits: '4', headingStyle: 9, separator: '.'})).toEqual({
      ...DEFAULT_SETTINGS,
      month: 'number',
    });
  });

  it('drops unknown keys and fills missing ones', () => {
    const out = parseSettings({position: 'MR', extra: 1});
    expect(out).toEqual({...DEFAULT_SETTINGS, position: 'MR', month: 'number'});
    expect(out).not.toHaveProperty('extra');
  });

  describe('text size and style', () => {
    it('keeps every size the text box offers', () => {
      for (const fontSize of FONT_SIZES) {
        expect(parseSettings({fontSize}).fontSize).toBe(fontSize);
      }
    });

    it('other sizes fall back to 36', () => {
      for (const fontSize of [50, '36', 0, -1, 36.5, null]) {
        expect(parseSettings({fontSize}).fontSize).toBe(36);
      }
    });

    it('bold and italic must be real booleans', () => {
      expect(parseSettings({bold: true, italic: true})).toMatchObject({bold: true, italic: true});
      expect(parseSettings({bold: 1, italic: 'yes'})).toMatchObject({bold: false, italic: false});
    });

    it("older files without them keep today's look: 36, plain", () => {
      expect(parseSettings({position: 'BR'})).toMatchObject({fontSize: 36, bold: false, italic: false});
    });
  });

  it('booleans must be real booleans', () => {
    expect(parseSettings({showTime: 'yes'}).showTime).toBe(false);
  });

  it('always reports schema version 1', () => {
    expect(parseSettings({version: 7}).version).toBe(1);
  });

  it('month: missing (older files) → number, so existing users see no change', () => {
    expect(parseSettings({}).month).toBe('number');
    expect(parseSettings({position: 'BR', showTime: true}).month).toBe('number');
  });

  it('month: no file at all → the new default, short', () => {
    expect(parseSettings(undefined).month).toBe('short');
  });

  it('month: keeps short/long, rejects anything else', () => {
    expect(parseSettings({month: 'short'}).month).toBe('short');
    expect(parseSettings({month: 'long'}).month).toBe('long');
    expect(parseSettings({month: 'Dec'}).month).toBe('number');
  });

  describe('heading (replaces timeInHeading)', () => {
    it('defaults to date', () => {
      expect(parseSettings({}).heading).toBe('date');
    });

    it('old timeInHeading: true becomes both', () => {
      expect(parseSettings({timeInHeading: true}).heading).toBe('both');
    });

    it('old timeInHeading: false becomes date', () => {
      expect(parseSettings({timeInHeading: false}).heading).toBe('date');
    });

    it('keeps every valid value', () => {
      for (const h of ['none', 'date', 'time', 'both']) {
        expect(parseSettings({heading: h}).heading).toBe(h);
      }
    });

    it('a saved heading wins over an old timeInHeading', () => {
      expect(parseSettings({heading: 'none', timeInHeading: true}).heading).toBe('none');
    });

    it('an invalid heading falls back to the old field', () => {
      expect(parseSettings({heading: 'all', timeInHeading: true}).heading).toBe('both');
    });

    it('drops the old field', () => {
      expect(parseSettings({timeInHeading: true})).not.toHaveProperty('timeInHeading');
    });
  });
});
