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
    expect(screen.getByTestId('preview-text').props.children).toBe('02-12-2026');
    expect(screen.getByTestId('preview-box-0')).toBeTruthy();
    expect(screen.queryByTestId('preview-box-1')).toBeNull();
  });

  it('shows the time in the chosen clock format', () => {
    render(<Preview settings={s({showTime: true, clock: '12h', seconds: true})} now={now} />);
    expect(screen.getByText('9:05:07 AM')).toBeTruthy();
  });

  it('time outside the heading gets its own plain box', () => {
    render(<Preview settings={s({showTime: true, timeInHeading: false})} now={now} />);
    expect(screen.getByTestId('preview-box-1')).toBeTruthy();
    expect(bg('preview-box-1')).toBe('#fff');
    expect(bg('preview-box-0')).toBe(HEADING_LOOK[2].backgroundColor);
  });

  it('time in the heading, below: one box with two lines', () => {
    render(<Preview settings={s({showTime: true, timeInHeading: true, timePlacement: 'below'})} now={now} />);
    expect(screen.queryByTestId('preview-box-1')).toBeNull();
    expect(screen.getByTestId('preview-text').props.children).toBe('02-12-2026\n09:05');
  });

  it('time in the heading, right: one line', () => {
    render(<Preview settings={s({showTime: true, timeInHeading: true, timePlacement: 'right'})} now={now} />);
    expect(screen.getByTestId('preview-text').props.children).toBe('02-12-2026 09:05');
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

  it('page map places the box where it will be inserted', () => {
    render(<Preview settings={s({position: 'BR'})} now={now} />);
    const box = StyleSheet.flatten(screen.getByTestId('map-box-0').props.style);
    const page = StyleSheet.flatten(screen.getByTestId('map-page').props.style);
    expect(box.left).toBeGreaterThan((page.width as number) / 2);
    expect(box.top).toBeGreaterThan((page.height as number) / 2);
  });
});
