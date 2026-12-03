import type {Rect, Size, TextBoxSpec} from '../sdk/noteSdk';
import type {Stamp} from '../format/formatStamp';
import type {Position, Settings} from '../settings/types';
import {measureText} from './measure';

export const FONT_SIZE = 36;
/** Distance from the page edges, as a fraction of page width (x) / height (y). */
export const MARGIN_RATIO = 0.05;
/** Space between the date box and a separate time box, px. */
export const GAP = 12;
/** Extra room around boxes when lassoing them, px. */
export const LASSO_PAD = 8;

export interface BoxPlan {
  /** Insert order; boxes[0] is always the heading box. */
  boxes: TextBoxSpec[];
  /** Lasso this, then set the heading. */
  headingRect: Rect;
  /** Lasso this last so the result stays selected. */
  selectRect: Rect;
}

type H = 'L' | 'C' | 'R';
type V = 'T' | 'M' | 'B';

const ANCHORS: Record<Position, [H, V]> = {
  TL: ['L', 'T'],
  TC: ['C', 'T'],
  TR: ['R', 'T'],
  ML: ['L', 'M'],
  C: ['C', 'M'],
  MR: ['R', 'M'],
  BL: ['L', 'B'],
  BC: ['C', 'B'],
  BR: ['R', 'B'],
  DRAG: ['C', 'M'],
};

function anchor(kind: H | V, pageLen: number, groupLen: number): number {
  const margin = pageLen * MARGIN_RATIO;
  const start =
    kind === 'L' || kind === 'T'
      ? margin
      : kind === 'R' || kind === 'B'
      ? pageLen - margin - groupLen
      : (pageLen - groupLen) / 2;
  // Keep the group on the page; if it is larger than the page, start at 0.
  return Math.max(0, Math.min(start, pageLen - groupLen));
}

const rect = (x: number, y: number, s: Size): Rect => ({
  left: Math.round(x),
  top: Math.round(y),
  right: Math.round(x + s.width),
  bottom: Math.round(y + s.height),
});

function padInside(r: Rect, page: Size): Rect {
  return {
    left: Math.max(0, r.left - LASSO_PAD),
    top: Math.max(0, r.top - LASSO_PAD),
    right: Math.min(page.width, r.right + LASSO_PAD),
    bottom: Math.min(page.height, r.bottom + LASSO_PAD),
  };
}

function boxTexts(stamp: Stamp, s: Settings): string[] {
  if (stamp.time === null) {
    return [stamp.date];
  }
  if (s.heading === 'both') {
    const joiner = s.timePlacement === 'right' ? ' ' : '\n';
    return [stamp.date + joiner + stamp.time];
  }
  return [stamp.date, stamp.time];
}

/** Where the stamp's text boxes go on the page and what to lasso. Pure; page pixels. */
export function planBoxes(stamp: Stamp, s: Settings, page: Size): BoxPlan {
  const texts = boxTexts(stamp, s);
  const sizes = texts.map(t => measureText(t, FONT_SIZE));
  const right = s.timePlacement === 'right';

  // Offsets of each box inside the group, and the group size.
  const offsets = [{x: 0, y: 0}];
  let group: Size = sizes[0];
  if (sizes.length === 2) {
    const [a, b] = sizes;
    offsets.push(right ? {x: a.width + GAP, y: 0} : {x: 0, y: a.height + GAP});
    group = right
      ? {width: a.width + GAP + b.width, height: Math.max(a.height, b.height)}
      : {width: Math.max(a.width, b.width), height: a.height + GAP + b.height};
  }

  const [hKind, vKind] = ANCHORS[s.position];
  const x = anchor(hKind, page.width, group.width);
  const y = anchor(vKind, page.height, group.height);

  const boxes: TextBoxSpec[] = texts.map((text, i) => ({
    text,
    fontSize: FONT_SIZE,
    rect: rect(x + offsets[i].x, y + offsets[i].y, sizes[i]),
  }));

  const all = boxes.map(b => b.rect);
  const union: Rect = {
    left: Math.min(...all.map(r => r.left)),
    top: Math.min(...all.map(r => r.top)),
    right: Math.max(...all.map(r => r.right)),
    bottom: Math.max(...all.map(r => r.bottom)),
  };

  return {
    boxes,
    headingRect: padInside(boxes[0].rect, page),
    selectRect: padInside(union, page),
  };
}
