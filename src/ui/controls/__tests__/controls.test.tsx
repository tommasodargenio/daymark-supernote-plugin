import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {Segmented} from '../Segmented';
import {Toggle} from '../Toggle';
import {PositionGrid} from '../PositionGrid';
import {OptionRow} from '../OptionRow';
import {StyleSheet, Text} from 'react-native';

const SEPARATORS = [
  {value: '-' as const, label: '-'},
  {value: '/' as const, label: '/'},
  {value: ' ' as const, label: 'space'},
];

describe('Segmented', () => {
  it('calls onChange with the pressed option', () => {
    const onChange = jest.fn();
    render(<Segmented label="Separator" options={SEPARATORS} value="-" onChange={onChange} />);
    fireEvent.press(screen.getByText('/'));
    expect(onChange).toHaveBeenCalledWith('/');
  });

  it('marks only the current option selected', () => {
    render(<Segmented label="Separator" options={SEPARATORS} value="/" onChange={jest.fn()} />);
    expect(screen.getByRole('button', {name: '/'}).props.accessibilityState).toEqual({selected: true});
    expect(screen.getByRole('button', {name: '-'}).props.accessibilityState).toEqual({selected: false});
  });

  it('shows its label', () => {
    render(<Segmented label="Separator" options={SEPARATORS} value="-" onChange={jest.fn()} />);
    expect(screen.getByText('Separator')).toBeTruthy();
  });
});

describe('Toggle', () => {
  it('flips the value when pressed', () => {
    const onChange = jest.fn();
    render(<Toggle label="Time" value={false} onChange={onChange} />);
    fireEvent.press(screen.getByRole('switch', {name: 'Time'}));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('flips back to off', () => {
    const onChange = jest.fn();
    render(<Toggle label="Time" value onChange={onChange} />);
    fireEvent.press(screen.getByRole('switch', {name: 'Time'}));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('reports its state', () => {
    render(<Toggle label="Time" value onChange={jest.fn()} />);
    expect(screen.getByRole('switch', {name: 'Time'}).props.accessibilityState).toEqual({checked: true});
  });
});

describe('PositionGrid', () => {
  it('pressing a cell selects that position', () => {
    const onChange = jest.fn();
    render(<PositionGrid value="TL" onChange={onChange} />);
    fireEvent.press(screen.getByTestId('cell-BR'));
    expect(onChange).toHaveBeenCalledWith('BR');
  });

  it('marks the current cell selected', () => {
    render(<PositionGrid value="C" onChange={jest.fn()} />);
    expect(screen.getByTestId('cell-C').props.accessibilityState).toEqual({selected: true});
    expect(screen.getByTestId('cell-TL').props.accessibilityState).toEqual({selected: false});
  });

  it('"Let me drag" selects DRAG', () => {
    const onChange = jest.fn();
    render(<PositionGrid value="TL" onChange={onChange} />);
    fireEvent.press(screen.getByRole('switch', {name: 'Let me drag'}));
    expect(onChange).toHaveBeenCalledWith('DRAG');
  });

  it('with DRAG no cell is selected', () => {
    render(<PositionGrid value="DRAG" onChange={jest.fn()} />);
    for (const p of ['TL', 'TC', 'TR', 'ML', 'C', 'MR', 'BL', 'BC', 'BR']) {
      expect(screen.getByTestId(`cell-${p}`).props.accessibilityState).toEqual({selected: false});
    }
  });

  it('turning "Let me drag" off goes back to the top-left corner', () => {
    const onChange = jest.fn();
    render(<PositionGrid value="DRAG" onChange={onChange} />);
    fireEvent.press(screen.getByRole('switch', {name: 'Let me drag'}));
    expect(onChange).toHaveBeenCalledWith('TL');
  });
});

describe('Toggle as a button', () => {
  it('shows its label above an Off button and turns on when pressed', () => {
    const onChange = jest.fn();
    render(<Toggle variant="button" label="Seconds" value={false} onChange={onChange} />);
    expect(screen.getByText('Seconds')).toBeTruthy();
    expect(screen.getByText('Off')).toBeTruthy();
    fireEvent.press(screen.getByRole('switch', {name: 'Seconds'}));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('shows On when on', () => {
    render(<Toggle variant="button" label="Seconds" value onChange={jest.fn()} />);
    expect(screen.getByText('On')).toBeTruthy();
    expect(screen.getByRole('switch', {name: 'Seconds'}).props.accessibilityState).toEqual({checked: true});
  });
});

describe('OptionRow', () => {
  it('shows its title and lays the columns side by side, wrapping when narrow', () => {
    render(
      <OptionRow title="Date">
        <Text>a</Text>
        <Text>b</Text>
      </OptionRow>,
    );
    expect(screen.getByText('Date')).toBeTruthy();
    const cols = StyleSheet.flatten(screen.getByTestId('option-row-Date').props.style);
    expect(cols.flexDirection).toBe('row');
    expect(cols.flexWrap).toBe('wrap');
  });
});
