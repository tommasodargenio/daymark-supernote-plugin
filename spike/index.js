/**
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {log, runNoteChecks} from './checks';

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();

const icon = Image.resolveAssetSource(require('./assets/icon.png')).uri;

PluginManager.registerButton(1, ['NOTE'], {
  id: 1,
  name: 'Spike',
  icon,
  showType: 0,
});

PluginManager.registerButtonListener({
  onButtonPress(event) {
    log.push(`button ${JSON.stringify(event)}`);
    if (event.id === 1) {
      runNoteChecks();
    }
  },
});

// Q9: config button opens the view
PluginManager.registerConfigButton().then(ok => {
  log.push(`Q9 registerConfigButton -> ${ok}`);
  PluginManager.registerConfigButtonListener({
    onClick() {
      log.push('Q9 config onClick');
      PluginManager.showPluginView().then(r => log.push(`Q9 showPluginView -> ${r}`));
    },
  });
});
