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

  // Libraries (react-native, react-native-fs, sn-plugin-lib's pathselector) merge these in; Daymark uses none.
  const LIBRARY_PERMISSIONS = [
    'INTERNET',
    'READ_EXTERNAL_STORAGE',
    'WRITE_EXTERNAL_STORAGE',
    'MANAGE_EXTERNAL_STORAGE',
    'SYSTEM_ALERT_WINDOW',
    'MOUNT_UNMOUNT_FILESYSTEMS',
  ];
  const manifest = (variant: string) =>
    fs.readFileSync(path.join(root, `android/app/src/${variant}/AndroidManifest.xml`), 'utf8');
  const usesPermissions = (xml: string) => xml.match(/<uses-permission[^>]*>/g) ?? [];

  it.each(LIBRARY_PERMISSIONS)('the package strips the merged %s permission', perm => {
    expect(manifest('main')).toMatch(
      new RegExp(`<uses-permission\\s+android:name="android\\.permission\\.${perm}"\\s+tools:node="remove"\\s*/>`),
    );
  });

  it('no manifest adds a permission', () => {
    for (const variant of ['main', 'debug']) {
      for (const tag of usesPermissions(manifest(variant))) {
        expect(tag).toMatch(/tools:node="remove"/);
      }
    }
  });

  it('has an icon file', () => {
    expect(pluginConfig.iconPath).not.toBe('');
    expect(fs.existsSync(path.join(root, pluginConfig.iconPath))).toBe(true);
  });
});
