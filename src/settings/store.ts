import {parseSettings} from './parse';
import {DEFAULT_SETTINGS, Settings} from './types';

/** Minimal file access, so the store can be tested without native modules. */
export interface FileIO {
  /** Plugin's private directory, or null if unavailable. */
  dir(): Promise<string | null>;
  /** File contents, or null if the file does not exist. */
  read(path: string): Promise<string | null>;
  write(path: string, data: string): Promise<void>;
  /** Moves `from` over `to`, replacing it. */
  rename(from: string, to: string): Promise<void>;
}

export class SettingsSaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SettingsSaveError';
    Object.setPrototypeOf(this, SettingsSaveError.prototype);
  }
}

const FILE_NAME = 'settings.json';

/** Never throws: anything unreadable gives the defaults. */
export async function loadSettings(io: FileIO): Promise<Settings> {
  try {
    const dir = await io.dir();
    if (!dir) {
      return {...DEFAULT_SETTINGS};
    }
    const text = await io.read(`${dir}/${FILE_NAME}`);
    return text === null ? {...DEFAULT_SETTINGS} : parseSettings(JSON.parse(text));
  } catch {
    return {...DEFAULT_SETTINGS};
  }
}

/** Saves run one after another: they share the temp file, so overlapping saves could clobber it. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Writes a temp file then renames it, so a failed write keeps the old settings.
 * Calls are serialized; the last call's settings end up on disk.
 */
export function saveSettings(io: FileIO, s: Settings): Promise<void> {
  const run = queue.then(() => writeSettings(io, s));
  queue = run.catch(() => undefined);
  return run;
}

async function writeSettings(io: FileIO, s: Settings): Promise<void> {
  let dir: string | null;
  try {
    dir = await io.dir();
  } catch (e) {
    throw new SettingsSaveError(`Plugin folder unavailable: ${(e as Error).message}`);
  }
  if (!dir) {
    throw new SettingsSaveError('Plugin folder unavailable');
  }
  const file = `${dir}/${FILE_NAME}`;
  const tmp = `${file}.tmp`;
  try {
    await io.write(tmp, JSON.stringify(s));
    await io.rename(tmp, file);
  } catch (e) {
    throw new SettingsSaveError(`Could not save settings: ${(e as Error).message}`);
  }
}
