import type {Size} from '../sdk/noteSdk';

// Calibrated on a Manta with the default note font (spike Q7, 2026-12-02).
/** Average glyph width as a fraction of fontSize (digit-safe). */
export const CHAR_WIDTH_FACTOR = 0.55;
/** Line height as a multiple of fontSize. */
export const LINE_HEIGHT_FACTOR = 1.4;
/** Inner padding of a text box, each side, in px. */
export const BOX_PADDING = 18;
// Checked on a Manta at sizes 36 and 86 with bold + italic (2026-12-03): no wrapping, lassos cover the box.
/** Bold glyphs are this much wider. */
export const BOLD_WIDTH_FACTOR = 1.08;
/** Italic slant sticks out past the last glyph by this fraction of fontSize. */
export const ITALIC_OVERHANG = 0.25;

export interface TextStyle {
  bold?: boolean;
  italic?: boolean;
}

/** Estimated text box size; the SDK offers no text metrics. Lines split on '\n'. */
export function measureText(text: string, fontSize: number, style: TextStyle = {}): Size {
  const lines = text.split('\n');
  const longest = Math.max(...lines.map(l => l.length));
  const glyphs = longest * fontSize * CHAR_WIDTH_FACTOR * (style.bold ? BOLD_WIDTH_FACTOR : 1);
  const overhang = style.italic ? ITALIC_OVERHANG * fontSize : 0;
  return {
    width: glyphs + overhang + 2 * BOX_PADDING,
    height: lines.length * fontSize * LINE_HEIGHT_FACTOR + 2 * BOX_PADDING,
  };
}
