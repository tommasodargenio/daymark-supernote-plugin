import {formatStamp} from '../format/formatStamp';
import {planBoxes} from '../layout/planBoxes';
import {NoteSdk, SdkError} from '../sdk/noteSdk';
import {FileIO, loadSettings} from '../settings/store';

export interface InsertDeps {
  sdk: NoteSdk;
  io: FileIO;
  now: () => Date;
}

export type InsertStep = 'insert' | 'lasso' | 'heading' | 'select';

export type InsertResult =
  | {ok: true}
  | {ok: false; step: InsertStep; error: SdkError; message: string};

/** sn-plugin-lib error when a title is set outside the main layer (spike Q6). */
export const MAIN_LAYER_ONLY = 810;

export const LAYER_MESSAGE =
  'Date added as plain text. Headings only work on the main layer — switch to it and tap again.';

const STEP_TEXT: Record<InsertStep, string> = {
  insert: 'insert the date',
  lasso: 'select the date',
  heading: 'set the heading',
  select: 'leave the date selected',
};

let running = false;

/** True while an insert is in progress (repeat taps are ignored). */
export function isRunning(): boolean {
  return running;
}

const asSdkError = (e: unknown): SdkError =>
  e instanceof SdkError ? e : new SdkError(-1, e instanceof Error ? e.message : String(e));

/**
 * Inserts today's stamp, makes it a heading and leaves it selected. Never throws.
 * Nothing is ever deleted: on failure, whatever was inserted stays on the page.
 */
export async function insertStamp(deps: InsertDeps): Promise<InsertResult> {
  if (running) {
    return {ok: true};
  }
  running = true;
  let step: InsertStep = 'insert';
  try {
    const settings = await loadSettings(deps.io);
    const page = await deps.sdk.getPageSize();
    const plan = planBoxes(formatStamp(deps.now(), settings), settings, page);

    for (const box of plan.boxes) {
      await deps.sdk.insertText(box);
    }
    if (plan.headingRect) {
      step = 'lasso';
      await deps.sdk.lasso(plan.headingRect);
      step = 'heading';
      await deps.sdk.setHeading(settings.headingStyle);
    }
    // Setting a title clears the lasso (spike Q3), so select the result again.
    step = 'select';
    await deps.sdk.lasso(plan.selectRect);
    return {ok: true};
  } catch (e) {
    const error = asSdkError(e);
    const message =
      step === 'heading' && error.code === MAIN_LAYER_ONLY
        ? LAYER_MESSAGE
        : `Could not ${STEP_TEXT[step]}: ${error.message}`;
    return {ok: false, step, error, message};
  } finally {
    running = false;
  }
}
