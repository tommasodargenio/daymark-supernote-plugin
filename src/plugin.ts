import {Image} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {insertStamp, InsertResult} from './actions/insertStamp';
import {snNoteSdk} from './sdk/snNoteSdk';
import {rnfsIO} from './settings/rnfsIO';
import {setLastError, setMode} from './ui/appState';

export const INSERT_BUTTON_ID = 1;

const runInsert = (): Promise<InsertResult> =>
  insertStamp({sdk: snNoteSdk, io: rnfsIO, now: () => new Date()});

/** Toolbar button handler: runs the insert; on failure shows the error view. Never rejects. */
export async function onButtonPress(
  event: {id: number},
  run: () => Promise<InsertResult> = runInsert,
): Promise<void> {
  if (event.id !== INSERT_BUTTON_ID) {
    return;
  }
  try {
    const result = await run();
    if (result.ok) {
      setLastError(null);
      setMode('closed');
      return;
    }
    setLastError(result.message);
    setMode('error');
    await PluginManager.showPluginView();
  } catch (e) {
    console.warn('Daymark: button handler failed', e);
  }
}

/** Config button (plugin management page) opens the settings screen. Never rejects. */
async function openSettings(): Promise<void> {
  setMode('settings');
  try {
    await PluginManager.showPluginView();
  } catch (e) {
    console.warn('Daymark: could not open settings', e);
  }
}

/**
 * Registers the "Insert date" toolbar button (NOTE only, no UI on tap), the config button
 * for settings, and their listeners. Never rejects.
 */
export async function registerPlugin(): Promise<void> {
  // Insert button first: settings must never hold it up or take it down.
  // Listener first, so a failed button registration can't leave a registered button without one.
  PluginManager.registerButtonListener({
    onButtonPress: event => {
      onButtonPress(event);
    },
  });
  try {
    await PluginManager.registerButton(1, ['NOTE'], {
      id: INSERT_BUTTON_ID,
      name: 'Insert date',
      icon: Image.resolveAssetSource(require('../assets/icon.png')).uri,
      showType: 0,
    });
  } catch (e) {
    console.warn('Daymark: could not register the toolbar button', e);
  }
  try {
    PluginManager.registerConfigButtonListener({onClick: openSettings});
    await PluginManager.registerConfigButton();
  } catch (e) {
    console.warn('Daymark: could not register the settings button', e);
  }
}
