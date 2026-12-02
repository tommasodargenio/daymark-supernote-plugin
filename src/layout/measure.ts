import type {Size} from '../sdk/noteSdk';

// Calibrated on a Manta with the default note font (spike Q7, 2026-12-02).
/** Average glyph width as a fraction of fontSize (digit-safe). */
export const CHAR_WIDTH_FACTOR = 0.55;
/** Line height as a multiple of fontSize. */
export const LINE_HEIGHT_FACTOR = 1.4;
/** Inner padding of a text box, each side, in px. */
export const BOX_PADDING = 18;

/** Estimated text box size; the SDK offers no text metrics. Lines split on '\n'. */
export function measureText(text: string, fontSize: number): Size {
  const lines = text.split('\n');
  const longest = Math.max(...lines.map(l => l.length));
  return {
    width: longest * fontSize * CHAR_WIDTH_FACTOR + 2 * BOX_PADDING,
    height: lines.length * fontSize * LINE_HEIGHT_FACTOR + 2 * BOX_PADDING,
  };
}
