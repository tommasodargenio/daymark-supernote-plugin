import {PluginManager} from 'sn-plugin-lib';
import {INSERT_BUTTON_ID, onButtonPress, registerPlugin} from '../plugin';
import {getLastError, getMode, setLastError, setMode} from '../ui/appState';
import type {InsertResult} from '../actions/insertStamp';

const mocked = (fn: unknown) => fn as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  setLastError(null);
  setMode('settings');
});

describe('registerPlugin', () => {
  it('registers one NOTE toolbar button that runs without UI, then a listener', async () => {
    await registerPlugin();
    expect(PluginManager.registerButton).toHaveBeenCalledWith(
      1,
      ['NOTE'],
      expect.objectContaining({id: INSERT_BUTTON_ID, name: 'Insert date', showType: 0}),
    );
    expect(PluginManager.registerButtonListener).toHaveBeenCalled();
    expect(mocked(PluginManager.registerButton).mock.invocationCallOrder[0]).toBeLessThan(
      mocked(PluginManager.registerButtonListener).mock.invocationCallOrder[0],
    );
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
});
