import {DEFAULT_SETTINGS, FONT_SIZES, Settings} from './types';

type Field = Exclude<keyof Settings, 'version'>;

/** Allowed values per field; anything else falls back to the default for that field. */
const ALLOWED: {[K in Field]: readonly Settings[K][]} = {
  position: ['TL', 'TC', 'TR', 'ML', 'C', 'MR', 'BL', 'BC', 'BR', 'DRAG'],
  dateOrder: ['DMY', 'MDY'],
  yearDigits: [2, 4],
  separator: ['-', '/', ' '],
  month: ['number', 'short', 'long'],
  showTime: [true, false],
  clock: ['24h', '12h'],
  seconds: [true, false],
  timePlacement: ['below', 'right'],
  heading: ['none', 'date', 'time', 'both'],
  headingStyle: [1, 2, 3, 4],
  fontSize: FONT_SIZES,
  bold: [true, false],
  italic: [true, false],
};

/** Validates untrusted JSON field by field. Never throws. */
export function parseSettings(raw: unknown): Settings {
  const src =
    raw !== null && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const out: Settings = {...DEFAULT_SETTINGS};
  for (const key of Object.keys(ALLOWED) as Field[]) {
    const value = src[key];
    if ((ALLOWED[key] as readonly unknown[]).includes(value)) {
      (out as unknown as Record<string, unknown>)[key] = value;
    }
  }
  // Files from before 'heading' existed: migrate the old timeInHeading switch.
  if (!(ALLOWED.heading as readonly unknown[]).includes(src.heading)) {
    out.heading = src.timeInHeading === true ? 'both' : 'date';
  }
  // Files from before 'month' existed always showed numbers: keep that, the short-name default is for new installs.
  const savedFile = src === raw;
  if (savedFile && !(ALLOWED.month as readonly unknown[]).includes(src.month)) {
    out.month = 'number';
  }
  return out;
}
