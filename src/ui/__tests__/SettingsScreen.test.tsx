import React from 'react';
import {act, fireEvent, render, screen, within} from '@testing-library/react-native';
import {StyleSheet} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {SettingsScreen} from '../SettingsScreen';
import type {FileIO} from '../../settings/store';
import {DEFAULT_SETTINGS} from '../../settings/types';
import {ui} from '../theme';

function memoryIO(initial?: string): FileIO & {files: Map<string, string>} {
  const files = new Map<string, string>();
  if (initial !== undefined) {
    files.set('/p/settings.json', initial);
  }
  return {
    files,
    dir: async () => '/p',
    read: async path => files.get(path) ?? null,
    write: jest.fn(async (path: string, data: string) => {
      files.set(path, data);
    }),
    rename: async (from, to) => {
      files.set(to, files.get(from)!);
      files.delete(from);
    },
  };
}

const saved = (io: {files: Map<string, string>}) => JSON.parse(io.files.get('/p/settings.json')!);
const now = () => new Date(2026, 11, 2, 9, 5, 7);

async function open(io: FileIO, clock = now) {
  render(<SettingsScreen io={io} now={clock} />);
  await screen.findByText('Preview', {}, {timeout: 5000});
}

beforeEach(() => jest.clearAllMocks());

describe('SettingsScreen', () => {
  it('shows the saved position selected', async () => {
    await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, position: 'BC'})));
    expect(screen.getByTestId('cell-BC').props.accessibilityState).toEqual({selected: true});
  });

  it('a corrupt settings file shows the defaults', async () => {
    await open(memoryIO('{not json'));
    expect(screen.getByTestId('cell-TL').props.accessibilityState).toEqual({selected: true});
    expect(screen.getByTestId('preview-text').props.children).toBe('2-Dec-2026');
  });

  it('changing the separator saves it and updates the preview', async () => {
    const io = memoryIO();
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: '/'}));
    });
    expect(saved(io).separator).toBe('/');
    expect(screen.getByTestId('preview-text').props.children).toBe('2/Dec/2026');
  });

  it('time options appear only when Time is on', async () => {
    await open(memoryIO());
    expect(screen.queryByText('Clock')).toBeNull();
    expect(screen.queryByRole('switch', {name: 'Seconds'})).toBeNull();
    await act(async () => {
      fireEvent.press(screen.getByRole('switch', {name: 'Time'}));
    });
    expect(screen.getByText('Clock')).toBeTruthy();
    expect(screen.getByRole('switch', {name: 'Seconds'})).toBeTruthy();
    expect(screen.getByText('Placement')).toBeTruthy();
  });

  it('time sub-options keep their values when Time is turned off and on again', async () => {
    const io = memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true}));
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: '12h'}));
    });
    await act(async () => {
      fireEvent.press(screen.getByRole('switch', {name: 'Time'}));
    });
    await act(async () => {
      fireEvent.press(screen.getByRole('switch', {name: 'Time'}));
    });
    expect(screen.getByRole('button', {name: '12h'}).props.accessibilityState).toEqual({selected: true});
    expect(saved(io).clock).toBe('12h');
  });

  it('a failed save shows a message and keeps the chosen value', async () => {
    const io = memoryIO();
    (io.write as jest.Mock).mockRejectedValue(new Error('disk full'));
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: '/'}));
    });
    expect(screen.getByText("Couldn't save settings")).toBeTruthy();
    expect(screen.getByRole('button', {name: '/'}).props.accessibilityState).toEqual({selected: true});
  });

  it('the save message clears after a later save works', async () => {
    const io = memoryIO();
    (io.write as jest.Mock).mockRejectedValueOnce(new Error('disk full'));
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: '/'}));
    });
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'space'}));
    });
    expect(screen.queryByText("Couldn't save settings")).toBeNull();
  });

  it('every option is saved', async () => {
    const io = memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true}));
    await open(io);
    const press = async (role: 'button' | 'switch', name: string) =>
      act(async () => {
        fireEvent.press(screen.getByRole(role, {name}));
      });
    await press('button', 'BR');
    await press('button', 'MM-DD');
    await press('button', '26');
    await press('button', '12h');
    await press('switch', 'Seconds');
    await press('button', 'Right');
    await press('button', 'Both');
    await press('button', 'Black');
    expect(saved(io)).toEqual({
      ...DEFAULT_SETTINGS,
      position: 'BR',
      dateOrder: 'MDY',
      yearDigits: 2,
      showTime: true,
      clock: '12h',
      seconds: true,
      timePlacement: 'right',
      heading: 'both',
      headingStyle: 1,
    });
  });

  it('month as a name saves it and shows it in the preview', async () => {
    const io = memoryIO();
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'Dec'}));
    });
    expect(saved(io).month).toBe('short');
    expect(screen.getByTestId('preview-text').props.children).toBe('2-Dec-2026');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'December'}));
    });
    expect(saved(io).month).toBe('long');
  });

  it('month buttons stay distinct in May (short and long names are equal)', async () => {
    await open(memoryIO(), () => new Date(2026, 4, 9));
    for (const name of ['12', 'Dec', 'December']) {
      expect(screen.getAllByRole('button', {name})).toHaveLength(1);
    }
  });

  it('heading choice: None and Date only while time is off', async () => {
    await open(memoryIO());
    const row = screen.getByTestId('option-row-Heading');
    expect(row).toContainElement(screen.getByRole('button', {name: 'None'}));
    expect(row).toContainElement(screen.getByRole('button', {name: 'Date'}));
    expect(screen.queryByRole('button', {name: 'Both'})).toBeNull();
    expect(screen.queryByRole('button', {name: 'Time'})).toBeNull();
  });

  it('heading choice: Time and Both appear with the time, and save', async () => {
    const io = memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true}));
    await open(io);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'Time'}));
    });
    expect(saved(io).heading).toBe('time');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'Both'}));
    });
    expect(saved(io).heading).toBe('both');
  });

  it('time off with a saved Time/Both heading shows Date selected (what gets inserted)', async () => {
    await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: false, heading: 'both'})));
    expect(screen.getByRole('button', {name: 'Date'}).props.accessibilityState).toEqual({selected: true});
  });

  it('no heading hides the heading style', async () => {
    const io = memoryIO();
    await open(io);
    expect(screen.getByText('Style')).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByRole('button', {name: 'None'}));
    });
    expect(saved(io).heading).toBe('none');
    expect(screen.queryByText('Style')).toBeNull();
  });

  it('fits the date options on one row', async () => {
    await open(memoryIO());
    for (const label of ['Order', 'Year', 'Month', 'Separator']) {
      expect(screen.getByTestId('option-row-Date')).toContainElement(screen.getByText(label));
    }
  });

  it('time row shows only the Time switch while time is off', async () => {
    await open(memoryIO());
    const row = screen.getByTestId('option-row-Time');
    expect(row).toContainElement(screen.getByRole('switch', {name: 'Time'}));
    expect(screen.queryByText('Clock')).toBeNull();
  });

  describe('layout', () => {
    it('Close sits on the title line, after the title', async () => {
      await open(memoryIO());
      const header = screen.getByTestId('settings-header');
      expect(header).toContainElement(screen.getByText('Daymark settings'));
      expect(header).toContainElement(screen.getByRole('button', {name: 'Close'}));
      const texts = within(header).getAllByText(/^(Daymark settings|Close)$/).map(t => t.props.children);
      expect(texts).toEqual(['Daymark settings', 'Close']);
      expect(StyleSheet.flatten(header.props.style)).toMatchObject({
        flexDirection: 'row',
        justifyContent: 'space-between',
      });
    });

    it('there is only one Close', async () => {
      await open(memoryIO());
      expect(screen.getAllByText('Close')).toHaveLength(1);
    });

    it('the preview is boxed in the top section, with the position grid', async () => {
      await open(memoryIO());
      const top = screen.getByTestId('settings-top');
      const frame = screen.getByTestId('preview-frame');
      expect(top).toContainElement(frame);
      expect(top).toContainElement(screen.getByTestId('cell-TL'));
      expect(frame).toContainElement(screen.getByTestId('preview-text'));
      expect(StyleSheet.flatten(frame.props.style).borderWidth).toBe(3);
    });

    it('grid, Let me drag and preview share one centred line; the preview fills the rest', async () => {
      await open(memoryIO());
      const top = StyleSheet.flatten(screen.getByTestId('settings-top').props.style);
      expect(top).toMatchObject({flexDirection: 'row', alignItems: 'center'});
      expect(top.flexWrap).not.toBe('wrap');
      expect(StyleSheet.flatten(screen.getByTestId('position-side').props.style).alignItems).toBe('center');
      expect(StyleSheet.flatten(screen.getByTestId('preview-frame').props.style)).toMatchObject({flex: 1, minWidth: 0});
      expect(screen.getAllByText('Position')).toHaveLength(1);
      // No bottom margin on Let me drag, or it sits off centre next to the grid.
      expect(StyleSheet.flatten(screen.getByTestId('toggle-Let me drag').props.style).marginBottom).toBe(0);
      // Let me drag already ends with its own gap: no second one before the preview.
      expect(StyleSheet.flatten(screen.getByTestId('position-grid').props.style).marginRight).toBe(0);
      expect(StyleSheet.flatten(screen.getByTestId('preview-frame').props.style).padding).toBeLessThanOrEqual(12);
    });

    it('a long date and time wrap inside the preview, never past it', async () => {
      await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true, timePlacement: 'right'})));
      expect(StyleSheet.flatten(screen.getByTestId('preview-sample').props.style).flexWrap).toBe('wrap');
    });

    it('title and Close are centred on the header line', async () => {
      await open(memoryIO());
      expect(StyleSheet.flatten(screen.getByTestId('settings-header').props.style).alignItems).toBe('center');
      expect(StyleSheet.flatten(screen.getByText('Daymark settings').props.style).includeFontPadding).toBe(false);
      expect(StyleSheet.flatten(screen.getByText('Close').props.style).includeFontPadding).toBe(false);
    });

    it('the top section comes before the Date options', async () => {
      await open(memoryIO());
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf('preview-frame')).toBeGreaterThan(-1);
      expect(json.indexOf('preview-frame')).toBeLessThan(json.indexOf('option-row-Date'));
    });

    it('tighter spacing keeps e-ink touch targets and text sizes', () => {
      expect(ui.option.minHeight).toBeGreaterThanOrEqual(56);
      expect(ui.optionText.fontSize).toBeGreaterThanOrEqual(28);
      expect(ui.label.fontSize).toBeGreaterThanOrEqual(28);
      expect(ui.row.marginBottom).toBeLessThanOrEqual(10);
    });
  });

  describe('text size and style', () => {
    it('Text row sits between Date and Time and offers the 8 device sizes', async () => {
      await open(memoryIO());
      const row = screen.getByTestId('option-row-Text');
      for (const size of ['36', '40', '44', '49', '52', '68', '72', '86']) {
        expect(row).toContainElement(screen.getByRole('button', {name: size}));
      }
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf('option-row-Date')).toBeLessThan(json.indexOf('option-row-Text'));
      expect(json.indexOf('option-row-Text')).toBeLessThan(json.indexOf('option-row-Time'));
    });

    it('36 is selected on a fresh install; picking 72 saves it', async () => {
      const io = memoryIO();
      await open(io);
      expect(screen.getByRole('button', {name: '36'}).props.accessibilityState).toEqual({selected: true});
      await act(async () => {
        fireEvent.press(screen.getByRole('button', {name: '72'}));
      });
      expect(saved(io).fontSize).toBe(72);
    });

    it('Bold and Italic switch independently, save, and show in the preview', async () => {
      const io = memoryIO();
      await open(io);
      const row = screen.getByTestId('option-row-Text');
      const bold = screen.getByRole('switch', {name: 'Bold'});
      const italic = screen.getByRole('switch', {name: 'Italic'});
      expect(row).toContainElement(bold);
      expect(row).toContainElement(italic);
      expect(row).toContainElement(screen.getByText('Font style'));
      await act(async () => {
        fireEvent.press(bold);
      });
      expect(saved(io)).toMatchObject({bold: true, italic: false});
      await act(async () => {
        fireEvent.press(screen.getByRole('switch', {name: 'Italic'}));
      });
      expect(saved(io)).toMatchObject({bold: true, italic: true});
      expect(screen.getByRole('switch', {name: 'Bold'}).props.accessibilityState).toEqual({checked: true});
      const text = StyleSheet.flatten(screen.getByTestId('preview-text').props.style);
      expect(text).toMatchObject({fontWeight: 'bold', fontStyle: 'italic'});
    });

    it('the B and I buttons are drawn bold and italic', async () => {
      await open(memoryIO());
      expect(StyleSheet.flatten(screen.getByText('B').props.style).fontWeight).toBe('bold');
      expect(StyleSheet.flatten(screen.getByText('I').props.style).fontStyle).toBe('italic');
    });
  });

  it('Close closes the view', async () => {
    await open(memoryIO());
    fireEvent.press(screen.getByText('Close'));
    expect(PluginManager.closePluginView).toHaveBeenCalled();
  });

  describe('preview clock', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    const ticking = () => {
      let t = new Date(2026, 11, 2, 9, 5, 7).getTime();
      return () => new Date((t += 1000));
    };

    it('with seconds on, refreshes every second', async () => {
      const io = memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true, seconds: true}));
      await open(io, ticking());
      const before = screen.getByText(/^9:05:\d\d$/).props.children;
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
      expect(screen.getByText(/^9:05:\d\d$/).props.children).not.toBe(before);
    });

    it('turning Seconds on shows the current time straight away', async () => {
      let t = new Date(2026, 11, 2, 9, 5, 7).getTime();
      const clock = () => new Date(t);
      await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true})), clock);
      t += 40000;
      await act(async () => {
        fireEvent.press(screen.getByRole('switch', {name: 'Seconds'}));
      });
      expect(screen.getByText('9:05:47')).toBeTruthy();
    });

    it('with seconds off, the minute changes on the minute', async () => {
      let t = new Date(2026, 11, 2, 9, 5, 58).getTime();
      const clock = () => new Date(t);
      await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true})), clock);
      t += 2000;
      await act(async () => {
        jest.advanceTimersByTime(2000);
      });
      expect(screen.getByText('9:06')).toBeTruthy();
    });

    it('with seconds off, does not redraw every second', async () => {
      const clock = jest.fn(now);
      await open(memoryIO(JSON.stringify({...DEFAULT_SETTINGS, showTime: true})), clock);
      const calls = clock.mock.calls.length;
      await act(async () => {
        jest.advanceTimersByTime(5000);
      });
      expect(clock.mock.calls.length).toBe(calls);
    });
  });
});
