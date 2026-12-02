/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {registerPlugin} from './src/plugin';

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();
registerPlugin();
