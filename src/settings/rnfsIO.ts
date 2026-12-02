/* istanbul ignore file -- thin native adapter, verified on device (spike Q8) */
import RNFS from 'react-native-fs';
import {PluginManager} from 'sn-plugin-lib';
import type {FileIO} from './store';

/** FileIO over react-native-fs in the plugin's private directory (no permission needed). */
export const rnfsIO: FileIO = {
  async dir() {
    return (await PluginManager.getPluginDirPath()) ?? null;
  },
  async read(path) {
    return (await RNFS.exists(path)) ? RNFS.readFile(path, 'utf8') : null;
  },
  async write(path, data) {
    await RNFS.writeFile(path, data, 'utf8');
  },
  async rename(from, to) {
    try {
      await RNFS.moveFile(from, to);
    } catch (e) {
      // Never drop the current file unless the replacement is really there.
      if (!(await RNFS.exists(from))) {
        throw e;
      }
      // Some file systems refuse to move over an existing file.
      if (await RNFS.exists(to)) {
        await RNFS.unlink(to);
      }
      await RNFS.moveFile(from, to);
    }
  },
};
