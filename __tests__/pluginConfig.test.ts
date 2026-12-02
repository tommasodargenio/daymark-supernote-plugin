import appJson from '../app.json';
import pluginConfig from '../PluginConfig.json';

describe('plugin identity', () => {
  it('registers the app under the plugin key the device launches', () => {
    expect(appJson.name).toBe(pluginConfig.pluginKey);
  });
});
