import {
  BOLD_WIDTH_FACTOR,
  BOX_PADDING,
  CHAR_WIDTH_FACTOR,
  ITALIC_OVERHANG,
  LINE_HEIGHT_FACTOR,
  measureText,
} from '../measure';

describe('measureText', () => {
  it('width = chars × fontSize × factor + padding on both sides', () => {
    expect(measureText('abcd', 36).width).toBe(4 * 36 * CHAR_WIDTH_FACTOR + 2 * BOX_PADDING);
  });

  it('height of two lines = 2 line heights + padding', () => {
    expect(measureText('a\nb', 36).height).toBe(2 * 36 * LINE_HEIGHT_FACTOR + 2 * BOX_PADDING);
  });

  it('uses the widest line for multi-line text', () => {
    expect(measureText('ab\nabcd', 36).width).toBe(measureText('abcd', 36).width);
  });

  it('scales with the font size', () => {
    const small = measureText('3-Dec-2026', 36);
    const big = measureText('3-Dec-2026', 86);
    expect(big.width - 2 * BOX_PADDING).toBeCloseTo(((small.width - 2 * BOX_PADDING) * 86) / 36);
    expect(big.height).toBeGreaterThan(small.height);
  });

  it('bold glyphs are wider', () => {
    const glyphs = 10 * 36 * CHAR_WIDTH_FACTOR;
    expect(measureText('abcdefghij', 36, {bold: true}).width).toBeCloseTo(glyphs * BOLD_WIDTH_FACTOR + 2 * BOX_PADDING);
  });

  it('italic adds one slant overhang, not one per line', () => {
    const plain = measureText('abcd\nab', 40).width;
    expect(measureText('abcd\nab', 40, {italic: true}).width).toBeCloseTo(plain + ITALIC_OVERHANG * 40);
  });

  it('style never changes the height', () => {
    expect(measureText('a\nb', 52, {bold: true, italic: true}).height).toBe(measureText('a\nb', 52).height);
  });

  it('bold and italic factors (checked on a Manta at 36 and 86)', () => {
    expect([BOLD_WIDTH_FACTOR, ITALIC_OVERHANG]).toEqual([1.08, 0.25]);
  });

  it('uses the spike-calibrated constants', () => {
    expect([CHAR_WIDTH_FACTOR, LINE_HEIGHT_FACTOR, BOX_PADDING]).toEqual([0.55, 1.4, 18]);
  });
});
