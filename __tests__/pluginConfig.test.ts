import fs from 'fs';
import path from 'path';
import appJson from '../app.json';
import packageJson from '../package.json';
import pluginConfig from '../PluginConfig.json';

const root = path.join(__dirname, '..');

// The device ties the bundle, the app and its events to these names; the working spike used one for all.
describe('plugin identity', () => {
  it('uses one name for the plugin key, display name, app and package', () => {
    const names = [pluginConfig.pluginKey, pluginConfig.name, appJson.name, packageJson.name];
    expect(new Set(names)).toEqual(new Set(['Daymark']));
  });
});

describe('release metadata', () => {
  it('description matches package.json', () => {
    expect(pluginConfig.desc).toBe(packageJson.description);
  });

  it('versionName matches package.json version', () => {
    expect(pluginConfig.versionName).toBe(packageJson.version);
  });

  it('versionCode is above the last released one', () => {
    const last = Number(fs.readFileSync(path.join(root, 'release/last-version-code'), 'utf8').trim());
    expect(Number.isInteger(last)).toBe(true);
    expect(Number(pluginConfig.versionCode)).toBeGreaterThan(last);
  });

  it('declares no permissions', () => {
    const perms = (pluginConfig as {permissions?: unknown[]}).permissions;
    expect(perms === undefined || perms.length === 0).toBe(true);
  });

  it('release Android manifest requests no permissions', () => {
    const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
    expect(manifest).not.toMatch(/uses-permission/);
  });

  it('has an icon file', () => {
    expect(pluginConfig.iconPath).not.toBe('');
    expect(fs.existsSync(path.join(root, pluginConfig.iconPath))).toBe(true);
  });
});
