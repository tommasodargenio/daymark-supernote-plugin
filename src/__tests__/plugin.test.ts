import {PluginManager} from 'sn-plugin-lib';
import {INSERT_BUTTON_ID, onButtonPress, registerPlugin} from '../plugin';
import {getLastError, getMode, setLastError, setMode} from '../ui/appState';
import type {InsertResult} from '../actions/insertStamp';

const mocked = (fn: unknown) => fn as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  setLastError(null);
  setMode('settings');
});

describe('registerPlugin', () => {
  it('registers one NOTE toolbar button that runs without UI, and a listener', async () => {
    await registerPlugin();
    expect(PluginManager.registerButton).toHaveBeenCalledWith(
      1,
      ['NOTE'],
      expect.objectContaining({id: INSERT_BUTTON_ID, name: 'Insert date', showType: 0}),
    );
    expect(PluginManager.registerButtonListener).toHaveBeenCalled();
  });
});

describe('onButtonPress', () => {
  it('success: no UI', async () => {
    const run = jest.fn(async (): Promise<InsertResult> => ({ok: true}));
    await onButtonPress({id: INSERT_BUTTON_ID}, run);
    expect(run).toHaveBeenCalled();
    expect(PluginManager.showPluginView).not.toHaveBeenCalled();
  });

  it('failure: stores the message, switches to error mode, opens the view', async () => {
    const run = jest.fn(
      async (): Promise<InsertResult> => ({
        ok: false,
        step: 'heading',
        error: new Error('x') as never,
        message: 'Nope',
      }),
    );
    await onButtonPress({id: INSERT_BUTTON_ID}, run);
    expect(getLastError()).toBe('Nope');
    expect(getMode()).toBe('error');
    expect(PluginManager.showPluginView).toHaveBeenCalled();
  });

  it('ignores other buttons', async () => {
    const run = jest.fn();
    await onButtonPress({id: 999}, run);
    expect(run).not.toHaveBeenCalled();
  });

  it('a failure while opening the error view never rejects', async () => {
    mocked(PluginManager.showPluginView).mockRejectedValueOnce(new Error('native'));
    const run = jest.fn(
      async (): Promise<InsertResult> => ({ok: false, step: 'insert', error: new Error('x') as never, message: 'Nope'}),
    );
    await expect(onButtonPress({id: INSERT_BUTTON_ID}, run)).resolves.toBeUndefined();
  });

  it('a successful insert clears an earlier error', async () => {
    setLastError('old');
    setMode('error');
    await onButtonPress({id: INSERT_BUTTON_ID}, async () => ({ok: true}));
    expect(getMode()).toBe('settings');
    expect(getLastError()).toBeNull();
  });
});

describe('registerPlugin robustness', () => {
  it('still registers the listener and resolves when registerButton fails', async () => {
    mocked(PluginManager.registerButton).mockRejectedValueOnce(new Error('native'));
    await expect(registerPlugin()).resolves.toBeUndefined();
    expect(PluginManager.registerButtonListener).toHaveBeenCalled();
  });
});
