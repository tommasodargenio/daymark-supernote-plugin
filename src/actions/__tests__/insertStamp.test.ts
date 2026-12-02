import {insertStamp, isRunning, LAYER_MESSAGE} from '../insertStamp';
import {NoteSdk, SdkError} from '../../sdk/noteSdk';
import type {FileIO} from '../../settings/store';
import {DEFAULT_SETTINGS, Settings} from '../../settings/types';
import {planBoxes} from '../../layout/planBoxes';
import {formatStamp} from '../../format/formatStamp';

const PAGE = {width: 1920, height: 2560};
const NOW = new Date(2026, 11, 2, 9, 5, 7);

/** NoteSdk fake that records calls in order; any method can be overridden. */
function fakeSdk(over: Partial<NoteSdk> = {}) {
  const calls: Array<[string, unknown?]> = [];
  const sdk: NoteSdk = {
    getPageSize: async () => {
      calls.push(['getPageSize']);
      return PAGE;
    },
    insertText: async box => {
      calls.push(['insertText', box]);
    },
    lasso: async rect => {
      calls.push(['lasso', rect]);
    },
    setHeading: async style => {
      calls.push(['setHeading', style]);
    },
    ...over,
  };
  return {sdk, calls};
}

function io(settings?: Partial<Settings>, failRead = false): FileIO {
  return {
    dir: async () => '/plugin',
    read: async () => {
      if (failRead) {
        throw new Error('EIO');
      }
      return settings ? JSON.stringify({...DEFAULT_SETTINGS, ...settings}) : null;
    },
    write: async () => undefined,
    rename: async () => undefined,
  };
}

const deps = (sdk: NoteSdk, fileIO: FileIO = io()) => ({sdk, io: fileIO, now: () => NOW});
const plan = (s: Settings) => planBoxes(formatStamp(NOW, s), s, PAGE);

describe('insertStamp', () => {
  it('defaults: page size, insert date, lasso heading, set gray-white, lasso selection', async () => {
    const {sdk, calls} = fakeSdk();
    const p = plan(DEFAULT_SETTINGS);
    expect(await insertStamp(deps(sdk))).toEqual({ok: true});
    expect(calls).toEqual([
      ['getPageSize'],
      ['insertText', p.boxes[0]],
      ['lasso', p.headingRect],
      ['setHeading', 2],
      ['lasso', p.selectRect],
    ]);
  });

  it('two boxes are both inserted before any lasso', async () => {
    const {sdk, calls} = fakeSdk();
    await insertStamp(deps(sdk, io({showTime: true, timeInHeading: false})));
    expect(calls.map(c => c[0])).toEqual([
      'getPageSize',
      'insertText',
      'insertText',
      'lasso',
      'setHeading',
      'lasso',
    ]);
  });

  it('uses the saved heading style', async () => {
    const {sdk, calls} = fakeSdk();
    await insertStamp(deps(sdk, io({headingStyle: 4})));
    expect(calls).toContainEqual(['setHeading', 4]);
  });

  it('unreadable settings → still inserts with defaults', async () => {
    const {sdk, calls} = fakeSdk();
    expect(await insertStamp(deps(sdk, io(undefined, true)))).toEqual({ok: true});
    expect(calls).toContainEqual(['setHeading', 2]);
  });

  it('heading failure stops there, reports the step, never deletes', async () => {
    const err = new SdkError(5, 'boom');
    const {sdk, calls} = fakeSdk({
      setHeading: async () => {
        throw err;
      },
    });
    const res = await insertStamp(deps(sdk));
    expect(res).toEqual({ok: false, step: 'heading', error: err, message: 'Could not set the heading: boom'});
    expect(calls.map(c => c[0])).toEqual(['getPageSize', 'insertText', 'lasso']);
  });

  it('main-layer error 810 → layer message', async () => {
    const {sdk} = fakeSdk({
      setHeading: async () => {
        throw new SdkError(810, 'This API can be called only on the main layer!');
      },
    });
    const res = await insertStamp(deps(sdk));
    expect(res).toMatchObject({ok: false, step: 'heading', message: LAYER_MESSAGE});
    expect(LAYER_MESSAGE).toBe(
      'Date added as plain text. Headings only work on the main layer — switch to it and tap again.',
    );
  });

  it.each([
    ['insertText', 'insert', 'Could not insert the date: x'],
    ['lasso', 'lasso', 'Could not select the date: x'],
  ] as const)('%s failure → step %s', async (method, step, message) => {
    const {sdk} = fakeSdk({
      [method]: async () => {
        throw new SdkError(1, 'x');
      },
    });
    expect(await insertStamp(deps(sdk))).toMatchObject({ok: false, step, message});
  });

  it('final selection failure → step select', async () => {
    let lassos = 0;
    const {sdk} = fakeSdk({
      lasso: async () => {
        lassos += 1;
        if (lassos === 2) {
          throw new SdkError(1, 'x');
        }
      },
    });
    expect(await insertStamp(deps(sdk))).toMatchObject({
      ok: false,
      step: 'select',
      message: 'Could not leave the date selected: x',
    });
  });

  it('a non-SDK error is wrapped, never thrown', async () => {
    const {sdk} = fakeSdk({
      insertText: async () => {
        throw new TypeError('native crash');
      },
    });
    const res = await insertStamp(deps(sdk));
    expect(res).toMatchObject({ok: false, step: 'insert'});
    expect(res.ok === false && res.error).toBeInstanceOf(SdkError);
  });

  it('a second tap while running is ignored; the first completes', async () => {
    let release!: () => void;
    const gate = new Promise<void>(r => (release = r));
    const first = fakeSdk({
      getPageSize: async () => {
        await gate;
        return PAGE;
      },
    });
    const second = fakeSdk();
    const p1 = insertStamp(deps(first.sdk));
    expect(isRunning()).toBe(true);
    expect(await insertStamp(deps(second.sdk))).toEqual({ok: true});
    expect(second.calls).toEqual([]);
    release();
    expect(await p1).toEqual({ok: true});
    expect(isRunning()).toBe(false);
  });
});
