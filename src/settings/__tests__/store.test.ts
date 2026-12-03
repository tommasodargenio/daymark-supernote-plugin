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
    expect(await loadSettings(io)).toEqual({...DEFAULT_SETTINGS, position: 'BC', month: 'number'});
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

  it('overlapping saves run one at a time; the last one wins and none fail', async () => {
    const {io, files} = memIO();
    // Model the real file system: writes take time, rename needs its source.
    // The first write is slow, the second fast, so unserialized saves interleave.
    const delays = [20, 1];
    (io.write as jest.Mock).mockImplementation(async (p: string, d: string) => {
      await new Promise(res => setTimeout(res, delays.shift() ?? 1));
      files.set(p, d);
    });
    (io.rename as jest.Mock).mockImplementation(async (from: string, to: string) => {
      if (!files.has(from)) {
        throw new Error('ENOENT');
      }
      files.set(to, files.get(from)!);
      files.delete(from);
    });
    const first = saveSettings(io, {...DEFAULT_SETTINGS, position: 'TR'});
    const second = saveSettings(io, {...DEFAULT_SETTINGS, position: 'BL'});
    await expect(Promise.all([first, second])).resolves.toBeDefined();
    expect(await loadSettings(io)).toEqual({...DEFAULT_SETTINGS, position: 'BL'});
  });

  it('a failed save does not block the next one', async () => {
    const {io} = memIO();
    (io.write as jest.Mock).mockRejectedValueOnce(new Error('ENOSPC'));
    const failed = saveSettings(io, DEFAULT_SETTINGS);
    const next = saveSettings(io, {...DEFAULT_SETTINGS, position: 'C'});
    await expect(failed).rejects.toBeInstanceOf(SettingsSaveError);
    await expect(next).resolves.toBeUndefined();
    expect(await loadSettings(io)).toEqual({...DEFAULT_SETTINGS, position: 'C'});
  });
});
