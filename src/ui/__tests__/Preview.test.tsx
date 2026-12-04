import React from 'react';
import {render, screen} from '@testing-library/react-native';
import {StyleSheet} from 'react-native';
import {HEADING_LOOK, Preview} from '../Preview';
import {DEFAULT_SETTINGS, Settings} from '../../settings/types';

const now = new Date(2026, 11, 2, 9, 5, 7);
const s = (over: Partial<Settings>): Settings => ({...DEFAULT_SETTINGS, ...over});
const bg = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).backgroundColor;

describe('Preview', () => {
  it('defaults: one heading box with the date', () => {
    render(<Preview settings={DEFAULT_SETTINGS} now={now} />);
    expect(screen.getByTestId('preview-text').props.children).toBe('2-Dec-2026');
    expect(screen.getByTestId('preview-box-0')).toBeTruthy();
    expect(screen.queryByTestId('preview-box-1')).toBeNull();
  });

  it('shows the time in the chosen clock format', () => {
    render(<Preview settings={s({showTime: true, clock: '12h', seconds: true})} now={now} />);
    expect(screen.getByText('9:05:07 AM')).toBeTruthy();
  });

  it('time outside the heading gets its own plain box', () => {
    render(<Preview settings={s({showTime: true, heading: 'date'})} now={now} />);
    expect(screen.getByTestId('preview-box-1')).toBeTruthy();
    expect(bg('preview-box-1')).toBe('#fff');
    expect(bg('preview-box-0')).toBe(HEADING_LOOK[2].backgroundColor);
  });

  it('time in the heading, below: one box with two lines', () => {
    render(<Preview settings={s({showTime: true, heading: 'both', timePlacement: 'below'})} now={now} />);
    expect(screen.queryByTestId('preview-box-1')).toBeNull();
    expect(screen.getByTestId('preview-text').props.children).toBe('2-Dec-2026\n9:05');
  });

  it('time in the heading, right: one line', () => {
    render(<Preview settings={s({showTime: true, heading: 'both', timePlacement: 'right'})} now={now} />);
    expect(screen.getByTestId('preview-text').props.children).toBe('2-Dec-2026 9:05');
  });

  it('separate time box sits right of the date when placed right', () => {
    render(<Preview settings={s({showTime: true, timePlacement: 'right'})} now={now} />);
    expect(StyleSheet.flatten(screen.getByTestId('preview-sample').props.style).flexDirection).toBe('row');
  });

  it('separate time box sits below the date when placed below', () => {
    render(<Preview settings={s({showTime: true, timePlacement: 'below'})} now={now} />);
    expect(StyleSheet.flatten(screen.getByTestId('preview-sample').props.style).flexDirection).toBe('column');
  });

  it('draws the heading in the chosen style', () => {
    render(<Preview settings={s({headingStyle: 1})} now={now} />);
    expect(bg('preview-box-0')).toBe(HEADING_LOOK[1].backgroundColor);
  });

  // Sampled from device screenshots (all_styles.png, 2026-12-04).
  it.each([
    [1, '#000', '#fff'],
    [2, '#9d9d9d', '#fff'],
    [3, '#c9c9c9', '#000'],
    [4, '#fff', '#000'],
  ] as const)('style %p matches the device: background %p, text %p', (style, back, fore) => {
    render(<Preview settings={s({headingStyle: style})} now={now} />);
    expect(bg('preview-box-0')).toBe(back);
    expect(StyleSheet.flatten(screen.getByTestId('preview-text').props.style).color).toBe(fore);
  });

  it('shadow is diagonal hatching inside the box, with no shadow edge', () => {
    render(<Preview settings={s({headingStyle: 4})} now={now} />);
    const box = StyleSheet.flatten(screen.getByTestId('preview-box-0').props.style);
    expect(box.overflow).toBe('hidden');
    expect(box.borderRightWidth ?? 0).toBe(0);
    expect(box.borderBottomWidth ?? 0).toBe(0);
    const lines = screen.getAllByTestId('preview-hatch-line');
    expect(lines.length).toBeGreaterThan(5);
    expect(StyleSheet.flatten(lines[0].props.style).transform).toEqual([{rotate: '45deg'}]);
  });

  it.each([1, 2, 3] as const)('style %p has no hatching', style => {
    render(<Preview settings={s({headingStyle: style})} now={now} />);
    expect(screen.queryByTestId('preview-hatch-line')).toBeNull();
  });

  it('hatching only on the heading box, not the plain time box', () => {
    render(<Preview settings={s({showTime: true, heading: 'date', headingStyle: 4})} now={now} />);
    expect(screen.getByTestId('preview-box-1').findAllByProps({testID: 'preview-hatch-line'})).toHaveLength(0);
  });

  it('heading on the time: the time box is styled, the date is plain', () => {
    render(<Preview settings={s({showTime: true, heading: 'time'})} now={now} />);
    expect(bg('preview-box-1')).toBe(HEADING_LOOK[2].backgroundColor);
    expect(bg('preview-box-0')).toBe('#fff');
  });

  it('no heading: nothing is styled', () => {
    render(<Preview settings={s({showTime: true, heading: 'none'})} now={now} />);
    expect(bg('preview-box-0')).toBe('#fff');
    expect(screen.queryByTestId('preview-box-1')).toBeNull();
  });

  it('preview text is compact (smaller than the inserted 36)', () => {
    render(<Preview settings={DEFAULT_SETTINGS} now={now} />);
    expect(StyleSheet.flatten(screen.getByTestId('preview-text').props.style).fontSize).toBeLessThanOrEqual(26);
  });

  it('boxes stay tight so seconds and the shadow style fit on one line', () => {
    render(<Preview settings={s({showTime: true, seconds: true, headingStyle: 4})} now={now} />);
    const box = StyleSheet.flatten(screen.getByTestId('preview-box-0').props.style);
    expect(box.paddingHorizontal).toBeLessThanOrEqual(10);
    expect(box.marginRight).toBeLessThanOrEqual(10);
  });

  it('plain text by default', () => {
    render(<Preview settings={DEFAULT_SETTINGS} now={now} />);
    const text = StyleSheet.flatten(screen.getByTestId('preview-text').props.style);
    expect(text.fontWeight).not.toBe('bold');
    expect(text.fontStyle).not.toBe('italic');
  });

  it('bold and italic apply to every box; size stays compact', () => {
    render(<Preview settings={s({showTime: true, bold: true, italic: true, fontSize: 86})} now={now} />);
    for (const id of ['preview-text', 'preview-text-1']) {
      expect(StyleSheet.flatten(screen.getByTestId(id).props.style)).toMatchObject({
        fontWeight: 'bold',
        fontStyle: 'italic',
        fontSize: 26,
      });
    }
  });

  it('has no page map', () => {
    render(<Preview settings={DEFAULT_SETTINGS} now={now} />);
    expect(screen.queryByTestId('map-page')).toBeNull();
  });
});
