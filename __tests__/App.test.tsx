import React from 'react';
import {act, render, screen} from '@testing-library/react-native';
import App from '../App';
import {setLastError, setMode} from '../src/ui/appState';

describe('App', () => {
  it('shows the last error in error mode, and follows later changes', () => {
    setLastError('First');
    setMode('error');
    render(<App />);
    expect(screen.getByText('First')).toBeTruthy();
    act(() => setLastError('Second'));
    expect(screen.getByText('Second')).toBeTruthy();
  });

  it('settings mode shows the settings screen', async () => {
    act(() => setMode('settings'));
    render(<App />);
    expect(await screen.findByText('Daymark settings', {}, {timeout: 5000})).toBeTruthy();
  });

  it('closed mode renders nothing, so the settings screen and its timer go away', () => {
    act(() => setMode('closed'));
    render(<App />);
    expect(screen.toJSON()).toBeNull();
  });
});
