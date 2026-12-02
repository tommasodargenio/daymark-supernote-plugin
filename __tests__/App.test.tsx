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

  it('settings mode shows a placeholder with Close (not a blank screen)', () => {
    act(() => setMode('settings'));
    render(<App />);
    expect(screen.getByText('Close')).toBeTruthy();
  });
});
