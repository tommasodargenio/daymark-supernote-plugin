import fs from 'fs';
import path from 'path';
import appJson from '../app.json';
import packageJson from '../package.json';
import pluginConfig from '../PluginConfig.json';

const root = path.join(__dirname, '..');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** A whole, positive version code ("1", "12"; not "1.5", "", "x"). */
const isWholeVersionCode = (v: string) => /^[1-9]\d*$/.test(v);
/** A file (not a folder) that starts with the PNG signature. */
const isPngFile = (p: string) =>
  fs.existsSync(p) && fs.statSync(p).isFile() && fs.readFileSync(p).subarray(0, 8).equals(PNG_SIGNATURE);

describe('release check helpers catch bad values', () => {
  it.each(['1.5', '', 'x', '0', '-1', '01'])('versionCode %p is rejected', v => {
    expect(isWholeVersionCode(v)).toBe(false);
  });

  it.each(['1', '2', '12', '105'])('versionCode %p is accepted', v => {
    expect(isWholeVersionCode(v)).toBe(true);
  });

  it('a folder or a non-PNG file is not an icon', () => {
    expect(isPngFile(path.join(root, 'assets'))).toBe(false);
    expect(isPngFile(path.join(root, 'package.json'))).toBe(false);
    expect(isPngFile(path.join(root, 'missing.png'))).toBe(false);
  });
});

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
    expect(isWholeVersionCode(pluginConfig.versionCode)).toBe(true);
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
    expect(isPngFile(path.join(root, pluginConfig.iconPath))).toBe(true);
  });
});
