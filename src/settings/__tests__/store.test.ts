import {FileIO, loadSettings, saveSettings, SettingsSaveError} from '../store';
import {DEFAULT_SETTINGS} from '../types';

const DIR = '/plugin';
const FILE = `${DIR}/settings.json`;
const TMP = `${FILE}.tmp`;

/** In-memory FileIO that records calls; individual methods can be made to fail. */
function memIO(initial: Record<string, string> = {}, dir: string | null = DIR) {
  const files = new Map(Object.entries(initial));
  const calls: string[] = [];
  const io: FileIO = {
    dir: jest.fn(async () => dir),
    read: jest.fn(async (p: string) => {
      calls.push(`read ${p}`);
      return files.has(p) ? files.get(p)! : null;
    }),
    write: jest.fn(async (p: string, d: string) => {
      calls.push(`write ${p}`);
      files.set(p, d);
    }),
    rename: jest.fn(async (from: string, to: string) => {
      calls.push(`rename ${from} ${to}`);
      files.set(to, files.get(from)!);
      files.delete(from);
    }),
  };
  return {io, files, calls};
}

describe('loadSettings', () => {
  it('no file → defaults', async () => {
    expect(await loadSettings(memIO().io)).toEqual(DEFAULT_SETTINGS);
  });

  it('corrupt JSON → defaults', async () => {
    expect(await loadSettings(memIO({[FILE]: '{not json'}).io)).toEqual(DEFAULT_SETTINGS);
  });

  it('read failure → defaults', async () => {
    const {io} = memIO();
    (io.read as jest.Mock).mockRejectedValueOnce(new Error('EIO'));
    expect(await loadSettings(io)).toEqual(DEFAULT_SETTINGS);
  });

  it('no plugin dir → defaults without reading', async () => {
    const {io} = memIO({}, null);
    expect(await loadSettings(io)).toEqual(DEFAULT_SETTINGS);
    expect(io.read).not.toHaveBeenCalled();
  });

  it('dir lookup failure → defaults', async () => {
    const {io} = memIO();
    (io.dir as jest.Mock).mockRejectedValueOnce(new Error('native'));
    expect(await loadSettings(io)).toEqual(DEFAULT_SETTINGS);
  });

  it('invalid fields fall back per field', async () => {
    const {io} = memIO({[FILE]: JSON.stringify({position: 'BC', clock: 'sundial'})});
    expect(await loadSettings(io)).toEqual({...DEFAULT_SETTINGS, position: 'BC'});
  });
});

describe('saveSettings', () => {
  it('round-trips through load', async () => {
    const {io} = memIO();
    await saveSettings(io, {...DEFAULT_SETTINGS, position: 'BC'});
    expect(await loadSettings(io)).toEqual({...DEFAULT_SETTINGS, position: 'BC'});
  });

  it('writes a temp file, then renames it over settings.json', async () => {
    const {io, calls} = memIO();
    await saveSettings(io, DEFAULT_SETTINGS);
    expect(calls).toEqual([`write ${TMP}`, `rename ${TMP} ${FILE}`]);
  });

  it('stores version 1 in the file', async () => {
    const {io, files} = memIO();
    await saveSettings(io, DEFAULT_SETTINGS);
    expect(JSON.parse(files.get(FILE)!).version).toBe(1);
  });

  it('no plugin dir → SettingsSaveError', async () => {
    await expect(saveSettings(memIO({}, null).io, DEFAULT_SETTINGS)).rejects.toBeInstanceOf(
      SettingsSaveError,
    );
  });

  it('write failure → SettingsSaveError and the old file is untouched', async () => {
    const old = JSON.stringify({...DEFAULT_SETTINGS, position: 'TR'});
    const {io, files} = memIO({[FILE]: old});
    (io.write as jest.Mock).mockRejectedValueOnce(new Error('ENOSPC'));
    await expect(saveSettings(io, DEFAULT_SETTINGS)).rejects.toBeInstanceOf(SettingsSaveError);
    expect(files.get(FILE)).toBe(old);
  });

  it('dir lookup failure on save → SettingsSaveError', async () => {
    const {io} = memIO();
    (io.dir as jest.Mock).mockRejectedValueOnce(new Error('native'));
    await expect(saveSettings(io, DEFAULT_SETTINGS)).rejects.toBeInstanceOf(SettingsSaveError);
  });

  it('rename failure → SettingsSaveError', async () => {
    const {io} = memIO();
    (io.rename as jest.Mock).mockRejectedValueOnce(new Error('EBUSY'));
    await expect(saveSettings(io, DEFAULT_SETTINGS)).rejects.toBeInstanceOf(SettingsSaveError);
  });
});
