import {formatStamp} from '../../format/formatStamp';
import {measureText} from '../measure';
import {GAP, LASSO_PAD, planBoxes} from '../planBoxes';
import {DEFAULT_SETTINGS, Position, Settings} from '../../settings/types';
import type {Rect} from '../../sdk/noteSdk';

const page = {width: 1920, height: 2560};
const DATE = '02-12-2026';
const TIME = '09:05';
const dateOnly = {date: DATE, time: null};
const withTime = {date: DATE, time: TIME};

const w = (t: string) => measureText(t, DEFAULT_SETTINGS.fontSize).width;
const h = (t: string) => measureText(t, DEFAULT_SETTINGS.fontSize).height;
const r = Math.round;

const twoBoxes = (over: Partial<Settings>): Settings => ({
  ...DEFAULT_SETTINGS,
  showTime: true,
  heading: 'date',
  ...over,
});

const union = (rects: Rect[]): Rect => ({
  left: Math.min(...rects.map(x => x.left)),
  top: Math.min(...rects.map(x => x.top)),
  right: Math.max(...rects.map(x => x.right)),
  bottom: Math.max(...rects.map(x => x.bottom)),
});

const pad = (x: Rect): Rect => ({
  left: x.left - LASSO_PAD,
  top: x.top - LASSO_PAD,
  right: x.right + LASSO_PAD,
  bottom: x.bottom + LASSO_PAD,
});

describe('planBoxes — composition', () => {
  it('date only (defaults, TL): one box at the 5% margins, measured size', () => {
    const plan = planBoxes(dateOnly, DEFAULT_SETTINGS, page);
    expect(plan.boxes).toEqual([
      {text: DATE, fontSize: 36, bold: false, italic: false, rect: {left: 96, top: 128, right: r(96 + w(DATE)), bottom: r(128 + h(DATE))}},
    ]);
    expect(plan.headingRect).toEqual(pad(plan.boxes[0].rect));
    expect(plan.selectRect).toEqual(pad(plan.boxes[0].rect));
  });

  it('time in heading, right: one box "date time"', () => {
    const plan = planBoxes(withTime, {...DEFAULT_SETTINGS, showTime: true, heading: 'both', timePlacement: 'right'}, page);
    expect(plan.boxes.map(b => b.text)).toEqual([`${DATE} ${TIME}`]);
  });

  it('time in heading, below: one two-line box with two-line height', () => {
    const plan = planBoxes(withTime, {...DEFAULT_SETTINGS, showTime: true, heading: 'both', timePlacement: 'below'}, page);
    expect(plan.boxes.map(b => b.text)).toEqual([`${DATE}\n${TIME}`]);
    const {rect} = plan.boxes[0];
    expect(rect.bottom - rect.top).toBe(r(128 + h(`${DATE}\n${TIME}`)) - 128);
  });

  it('time not in heading, right: time box GAP right of date; heading = date only; select = both', () => {
    const plan = planBoxes(withTime, twoBoxes({timePlacement: 'right'}), page);
    const [date, time] = plan.boxes;
    expect([date.text, time.text]).toEqual([DATE, TIME]);
    expect(time.rect.left).toBe(date.rect.right + GAP);
    expect(time.rect.top).toBe(date.rect.top);
    expect(plan.headingRect).toEqual(pad(date.rect));
    expect(plan.selectRect).toEqual(pad(union([date.rect, time.rect])));
  });

  it('time not in heading, below: time box GAP under the date', () => {
    const plan = planBoxes(withTime, twoBoxes({timePlacement: 'below'}), page);
    const [date, time] = plan.boxes;
    expect(time.rect.top).toBe(date.rect.bottom + GAP);
    expect(time.rect.left).toBe(date.rect.left);
  });
});

describe('planBoxes — position of the whole group', () => {
  const groupW = w(DATE) + GAP + w(TIME);
  const groupH = h(DATE);
  const mx = 96;
  const my = 128;
  const cx = (1920 - groupW) / 2;
  const cy = (2560 - groupH) / 2;
  const rx = 1920 - mx - groupW;
  const by = 2560 - my - groupH;

  it.each<[Position, number, number]>([
    ['TL', mx, my],
    ['TC', cx, my],
    ['TR', rx, my],
    ['ML', mx, cy],
    ['C', cx, cy],
    ['MR', rx, cy],
    ['BL', mx, by],
    ['BC', cx, by],
    ['BR', rx, by],
    ['DRAG', cx, cy],
  ])('%s anchors the group at (%d, %d)', (position, x, y) => {
    const plan = planBoxes(withTime, twoBoxes({timePlacement: 'right', position}), page);
    const group = union(plan.boxes.map(b => b.rect));
    expect(group.left).toBe(r(x));
    expect(group.top).toBe(r(y));
  });

  it('BR: the group (not the date box) ends at page − margin', () => {
    const plan = planBoxes(withTime, twoBoxes({timePlacement: 'right', position: 'BR'}), page);
    const group = union(plan.boxes.map(b => b.rect));
    expect(Math.abs(group.right - (1920 - mx))).toBeLessThanOrEqual(1);
    expect(Math.abs(group.bottom - (2560 - my))).toBeLessThanOrEqual(1);
  });
});

describe('planBoxes — page sizes', () => {
  it('scales margins with page size (A6X 1404×1872)', () => {
    const plan = planBoxes(dateOnly, DEFAULT_SETTINGS, {width: 1404, height: 1872});
    expect(plan.boxes[0].rect.left).toBe(70);
    expect(plan.boxes[0].rect.top).toBe(94);
  });

  it('group larger than the page: never negative, lasso rects stay inside the page', () => {
    const tiny = {width: 200, height: 100};
    for (const position of ['TL', 'C', 'BR'] as Position[]) {
      const plan = planBoxes(withTime, twoBoxes({timePlacement: 'below', position}), tiny);
      for (const b of plan.boxes) {
        expect(b.rect.left).toBeGreaterThanOrEqual(0);
        expect(b.rect.top).toBeGreaterThanOrEqual(0);
      }
      for (const x of [plan.headingRect!, plan.selectRect]) {
        expect(x.left).toBeGreaterThanOrEqual(0);
        expect(x.top).toBeGreaterThanOrEqual(0);
        expect(x.right).toBeLessThanOrEqual(tiny.width);
        expect(x.bottom).toBeLessThanOrEqual(tiny.height);
      }
    }
  });

  it('a long month name with the time on the right stays on the page at TR and BR (time drops below)', () => {
    const s = {...DEFAULT_SETTINGS, month: 'long' as const, showTime: true, clock: '12h' as const,
      seconds: true, timePlacement: 'right' as const};
    const stamp = formatStamp(new Date(2026, 8, 30, 12, 59, 59), s);
    const narrow = {width: 700, height: 900}; // the group is ~650px wide, so the clamp has to act
    for (const position of ['TR', 'BR'] as const) {
      const plan = planBoxes(stamp, {...s, position}, narrow);
      for (const box of [...plan.boxes.map(b => b.rect), plan.headingRect!, plan.selectRect]) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(narrow.width);
        expect(box.bottom).toBeLessThanOrEqual(narrow.height);
      }
      // Too wide for "right" between the margins: the time drops below the date.
      expect(plan.boxes[1].rect.top).toBe(plan.boxes[0].rect.bottom + GAP);
    }
  });
});

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe('planBoxes — text size and style', () => {
  it('boxes carry the chosen size, bold and italic', () => {
    const plan = planBoxes(withTime, twoBoxes({fontSize: 68, bold: true, italic: true}), page);
    for (const b of plan.boxes) {
      expect(b).toMatchObject({fontSize: 68, bold: true, italic: true});
    }
  });

  it('box rects are measured at the chosen size and style', () => {
    const s = {...DEFAULT_SETTINGS, fontSize: 86 as const, bold: true, italic: true};
    const {rect} = planBoxes(dateOnly, s, page).boxes[0];
    const m = measureText(DATE, 86, {bold: true, italic: true});
    expect(rect.right - rect.left).toBe(r(96 + m.width) - 96);
    expect(rect.bottom - rect.top).toBe(r(128 + m.height) - 128);
  });

  it('bigger text: bigger heading and selection lassos', () => {
    const small = planBoxes(dateOnly, DEFAULT_SETTINGS, page);
    const big = planBoxes(dateOnly, {...DEFAULT_SETTINGS, fontSize: 86}, page);
    expect(big.selectRect.right - big.selectRect.left).toBeGreaterThan(small.selectRect.right - small.selectRect.left);
    expect(big.headingRect!.bottom - big.headingRect!.top).toBeGreaterThan(small.headingRect!.bottom - small.headingRect!.top);
  });

  it('86 bold italic, long month, 12h seconds on the right stays on the page in every corner', () => {
    const s: Settings = {...DEFAULT_SETTINGS, fontSize: 86, bold: true, italic: true, month: 'long',
      showTime: true, clock: '12h', seconds: true, timePlacement: 'right'};
    const stamp = formatStamp(new Date(2026, 8, 30, 12, 59, 59), s);
    for (const position of ['TL', 'TR', 'BL', 'BR', 'C'] as Position[]) {
      const plan = planBoxes(stamp, {...s, position}, page);
      for (const box of [...plan.boxes.map(b => b.rect), plan.headingRect!, plan.selectRect]) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(page.width);
        expect(box.bottom).toBeLessThanOrEqual(page.height);
      }
    }
  });
});

describe('planBoxes — too wide for "right" on a narrow page', () => {
  const nomad = {width: 1404, height: 1872};
  const widest: Settings = {...DEFAULT_SETTINGS, fontSize: 86, bold: true, italic: true, month: 'long',
    showTime: true, clock: '12h', seconds: true, timePlacement: 'right'};
  const stamp = formatStamp(new Date(2026, 8, 30, 12, 59, 59), widest);

  it.each(['date', 'time', 'both', 'none'] as const)(
    'heading %s: every box stays on a 1404-wide page, at every position',
    heading => {
      for (const position of ['TL', 'TC', 'TR', 'ML', 'C', 'MR', 'BL', 'BC', 'BR', 'DRAG'] as Position[]) {
        const plan = planBoxes(stamp, {...widest, heading, position}, nomad);
        for (const box of plan.boxes.map(b => b.rect)) {
          expect(box.left).toBeGreaterThanOrEqual(0);
          expect(box.right).toBeLessThanOrEqual(nomad.width);
          expect(box.bottom).toBeLessThanOrEqual(nomad.height);
        }
      }
    },
  );

  it('two boxes: the time drops below the date', () => {
    const [date, time] = planBoxes(stamp, {...widest, heading: 'date'}, nomad).boxes;
    expect(time.rect.left).toBe(date.rect.left);
    expect(time.rect.top).toBe(date.rect.bottom + GAP);
  });

  it('one box: date and time go on two lines', () => {
    const [box] = planBoxes(stamp, {...widest, heading: 'both'}, nomad).boxes;
    expect(box.text).toBe(`${stamp.date}\n${stamp.time}`);
  });

  it('when it fits, "right" is kept (Manta page)', () => {
    const [date, time] = planBoxes(stamp, {...widest, heading: 'date'}, page).boxes;
    expect(time.rect.top).toBe(date.rect.top);
    expect(time.rect.left).toBe(date.rect.right + GAP);
  });
});

describe('planBoxes — what becomes the heading', () => {
  it('none, time off: one box, no heading', () => {
    const plan = planBoxes(dateOnly, {...DEFAULT_SETTINGS, heading: 'none'}, page);
    expect(plan.boxes.map(b => b.text)).toEqual([DATE]);
    expect(plan.headingRect).toBeNull();
    expect(plan.headingIndex).toBeNull();
  });

  it('none, time on: one box with date and time, no heading', () => {
    const plan = planBoxes(withTime, twoBoxes({heading: 'none', timePlacement: 'right'}), page);
    expect(plan.boxes.map(b => b.text)).toEqual([`${DATE} ${TIME}`]);
    expect(plan.headingRect).toBeNull();
    expect(plan.selectRect).toEqual(pad(plan.boxes[0].rect));
  });

  it('date, time on: two boxes, heading on the date', () => {
    const plan = planBoxes(withTime, twoBoxes({heading: 'date'}), page);
    expect(plan.boxes.map(b => b.text)).toEqual([DATE, TIME]);
    expect(plan.headingIndex).toBe(0);
    expect(plan.headingRect).toEqual(pad(plan.boxes[0].rect));
  });

  it('time, time on: two boxes, heading on the time', () => {
    const plan = planBoxes(withTime, twoBoxes({heading: 'time'}), page);
    expect(plan.boxes.map(b => b.text)).toEqual([DATE, TIME]);
    expect(plan.headingIndex).toBe(1);
    expect(plan.headingRect).toEqual(pad(plan.boxes[1].rect));
  });

  it('time, time off: falls back to the date', () => {
    const plan = planBoxes(dateOnly, {...DEFAULT_SETTINGS, heading: 'time'}, page);
    expect(plan.headingIndex).toBe(0);
    expect(plan.headingRect).toEqual(pad(plan.boxes[0].rect));
  });

  it('both, time on below: one box on two lines, heading', () => {
    const plan = planBoxes(withTime, twoBoxes({heading: 'both', timePlacement: 'below'}), page);
    expect(plan.boxes.map(b => b.text)).toEqual([`${DATE}\n${TIME}`]);
    expect(plan.headingIndex).toBe(0);
  });

  it('the heading lasso never catches the other box, at any position and placement', () => {
    const positions: Position[] = ['TL', 'TC', 'TR', 'ML', 'C', 'MR', 'BL', 'BC', 'BR', 'DRAG'];
    for (const position of positions) {
      for (const timePlacement of ['below', 'right'] as const) {
        const onTime = planBoxes(withTime, twoBoxes({heading: 'time', position, timePlacement}), page);
        expect(overlaps(onTime.headingRect!, onTime.boxes[0].rect)).toBe(false);
        const onDate = planBoxes(withTime, twoBoxes({heading: 'date', position, timePlacement}), page);
        expect(overlaps(onDate.headingRect!, onDate.boxes[1].rect)).toBe(false);
      }
    }
  });
});
