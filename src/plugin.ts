import {Image} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {insertStamp, InsertResult} from './actions/insertStamp';
import {snNoteSdk} from './sdk/snNoteSdk';
import {rnfsIO} from './settings/rnfsIO';
import {setLastError, setMode} from './ui/appState';

export const INSERT_BUTTON_ID = 1;

const runInsert = (): Promise<InsertResult> =>
  insertStamp({sdk: snNoteSdk, io: rnfsIO, now: () => new Date()});

/** Toolbar button handler: runs the insert; on failure shows the error view. */
export async function onButtonPress(
  event: {id: number},
  run: () => Promise<InsertResult> = runInsert,
): Promise<void> {
  if (event.id !== INSERT_BUTTON_ID) {
    return;
  }
  const result = await run();
  if (!result.ok) {
    setLastError(result.message);
    setMode('error');
    await PluginManager.showPluginView();
  }
}

/** Registers the "Insert date" toolbar button (NOTE only, no UI on tap) and its listener. */
export async function registerPlugin(): Promise<void> {
  await PluginManager.registerButton(1, ['NOTE'], {
    id: INSERT_BUTTON_ID,
    name: 'Insert date',
    icon: Image.resolveAssetSource(require('../assets/icon.png')).uri,
    showType: 0,
  });
  PluginManager.registerButtonListener({
    onButtonPress: event => {
      onButtonPress(event);
    },
  });
}
