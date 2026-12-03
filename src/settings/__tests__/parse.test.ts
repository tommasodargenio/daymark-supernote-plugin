import {parseSettings} from '../parse';
import {DEFAULT_SETTINGS} from '../types';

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
      timeInHeading: true,
      headingStyle: 4,
    };
    expect(parseSettings(all)).toEqual(all);
  });

  it('wrong types or unknown values fall back per field', () => {
    expect(parseSettings({yearDigits: '4', headingStyle: 9, separator: '.'})).toEqual(DEFAULT_SETTINGS);
  });

  it('drops unknown keys and fills missing ones', () => {
    const out = parseSettings({position: 'MR', extra: 1});
    expect(out).toEqual({...DEFAULT_SETTINGS, position: 'MR'});
    expect(out).not.toHaveProperty('extra');
  });

  it('booleans must be real booleans', () => {
    expect(parseSettings({showTime: 'yes'}).showTime).toBe(false);
  });

  it('always reports schema version 1', () => {
    expect(parseSettings({version: 7}).version).toBe(1);
  });

  it('month: missing (older files) → number', () => {
    expect(parseSettings({}).month).toBe('number');
  });

  it('month: keeps short/long, rejects anything else', () => {
    expect(parseSettings({month: 'short'}).month).toBe('short');
    expect(parseSettings({month: 'long'}).month).toBe('long');
    expect(parseSettings({month: 'Dec'}).month).toBe('number');
  });
});
