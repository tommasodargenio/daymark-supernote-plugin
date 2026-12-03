export type Position = 'TL' | 'TC' | 'TR' | 'ML' | 'C' | 'MR' | 'BL' | 'BC' | 'BR' | 'DRAG';

/** sn-plugin-lib title styles: 1 black, 2 gray-white, 3 gray-black, 4 shadow. */
export type HeadingStyle = 1 | 2 | 3 | 4;

export type HeadingScope = 'none' | 'date' | 'time' | 'both';

/** The sizes the device's own text box offers. */
export const FONT_SIZES = [36, 40, 44, 49, 52, 68, 72, 86] as const;
export type FontSize = (typeof FONT_SIZES)[number];

export interface Settings {
  version: 1;
  position: Position;
  dateOrder: 'DMY' | 'MDY';
  yearDigits: 2 | 4;
  separator: '-' | '/' | ' ';
  /** Month as a number (12) or an English name, short (Dec) or long (December). */
  month: 'number' | 'short' | 'long';
  showTime: boolean;
  clock: '24h' | '12h';
  seconds: boolean;
  timePlacement: 'below' | 'right';
  /** Which part becomes the heading. 'both' = date and time in one box. */
  heading: HeadingScope;
  headingStyle: HeadingStyle;
  /** Shared by the date and time boxes. */
  fontSize: FontSize;
  bold: boolean;
  italic: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  position: 'TL',
  dateOrder: 'DMY',
  yearDigits: 4,
  separator: '-',
  month: 'short',
  showTime: false,
  clock: '24h',
  seconds: false,
  timePlacement: 'right',
  heading: 'date',
  headingStyle: 2,
  fontSize: 36,
  bold: false,
  italic: false,
};
