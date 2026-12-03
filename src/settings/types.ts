export type Position = 'TL' | 'TC' | 'TR' | 'ML' | 'C' | 'MR' | 'BL' | 'BC' | 'BR' | 'DRAG';

/** sn-plugin-lib title styles: 1 black, 2 gray-white, 3 gray-black, 4 shadow. */
export type HeadingStyle = 1 | 2 | 3 | 4;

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
  timeInHeading: boolean;
  headingStyle: HeadingStyle;
}

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  position: 'TL',
  dateOrder: 'DMY',
  yearDigits: 4,
  separator: '-',
  month: 'number',
  showTime: false,
  clock: '24h',
  seconds: false,
  timePlacement: 'below',
  timeInHeading: false,
  headingStyle: 2,
};
