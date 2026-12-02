import {BOX_PADDING, CHAR_WIDTH_FACTOR, LINE_HEIGHT_FACTOR, measureText} from '../measure';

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

  it('uses the spike-calibrated constants', () => {
    expect([CHAR_WIDTH_FACTOR, LINE_HEIGHT_FACTOR, BOX_PADDING]).toEqual([0.55, 1.4, 18]);
  });
});
