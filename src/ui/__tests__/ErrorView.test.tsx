import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {PluginManager} from 'sn-plugin-lib';
import {ErrorView} from '../ErrorView';
import {getLastError, getMode, setLastError, setMode} from '../appState';

describe('ErrorView', () => {
  it('shows the message', () => {
    render(<ErrorView message="Switch layers" />);
    expect(screen.getByText('Switch layers')).toBeTruthy();
  });

  it('Close closes the plugin view', () => {
    render(<ErrorView message="X" />);
    fireEvent.press(screen.getByText('Close'));
    expect(PluginManager.closePluginView).toHaveBeenCalled();
  });

  it('Close leaves error mode so the next open is not a stale error', () => {
    setLastError('old');
    setMode('error');
    render(<ErrorView message="X" />);
    fireEvent.press(screen.getByText('Close'));
    expect(getMode()).toBe('settings');
    expect(getLastError()).toBeNull();
  });
});
