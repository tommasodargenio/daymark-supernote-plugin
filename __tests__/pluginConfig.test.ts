import appJson from '../app.json';
import packageJson from '../package.json';
import pluginConfig from '../PluginConfig.json';

// The device ties the bundle, the app and its events to these names; the working spike used one for all.
describe('plugin identity', () => {
  it('uses one name for the plugin key, display name, app and package', () => {
    const names = [pluginConfig.pluginKey, pluginConfig.name, appJson.name, packageJson.name];
    expect(new Set(names)).toEqual(new Set(['Daymark']));
  });
});
