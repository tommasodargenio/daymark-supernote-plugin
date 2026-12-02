import {getLastError, getMode, setLastError, setMode, subscribe} from '../appState';

describe('appState', () => {
  it('stores the last error and mode', () => {
    setLastError('boom');
    setMode('error');
    expect(getLastError()).toBe('boom');
    expect(getMode()).toBe('error');
  });

  it('notifies subscribers on change until unsubscribed', () => {
    const listener = jest.fn();
    const unsubscribe = subscribe(listener);
    setLastError('a');
    setMode('settings');
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    setLastError(null);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
