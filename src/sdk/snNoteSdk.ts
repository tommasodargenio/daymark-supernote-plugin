import {PluginCommAPI, PluginNoteAPI} from 'sn-plugin-lib';
import {NoteSdk, SdkError, Size} from './noteSdk';

/** Manta page; used when the device does not report a usable size. */
export const FALLBACK_PAGE: Size = {width: 1920, height: 2560};

interface Response {
  success?: boolean;
  result?: unknown;
  error?: {code?: number; message?: string} | null;
}

/** Unwraps an sn-plugin-lib APIResponse; throws SdkError unless it succeeded with a truthy result. */
function check(op: string, raw: unknown): unknown {
  const res = raw as Response | null | undefined;
  if (!res || res.success !== true) {
    throw new SdkError(res?.error?.code ?? -1, res?.error?.message ?? `${op}: no response`);
  }
  if (res.result === false) {
    throw new SdkError(-2, `${op} did nothing`);
  }
  return res.result;
}

const validSize = (v: unknown): v is Size => {
  const s = v as Size | null | undefined;
  return !!s && Number.isFinite(s.width) && Number.isFinite(s.height) && s.width > 0 && s.height > 0;
};

export const snNoteSdk: NoteSdk = {
  async getPageSize() {
    try {
      const size = check('getPageDisplaySize', await PluginCommAPI.getPageDisplaySize());
      return validSize(size) ? {width: size.width, height: size.height} : FALLBACK_PAGE;
    } catch {
      return FALLBACK_PAGE;
    }
  },

  async insertText(box) {
    check(
      'insertText',
      await PluginNoteAPI.insertText({
        textContentFull: box.text,
        textRect: box.rect,
        fontSize: box.fontSize,
        textAlign: 0,
        textBold: box.bold ? 1 : 0,
        textItalics: box.italic ? 1 : 0,
        textFrameWidthType: 1,
        textFrameStyle: 0,
        textEditable: 0,
      }),
    );
  },

  async lasso(rect) {
    check('lassoElements', await PluginCommAPI.lassoElements(rect));
  },

  async setHeading(style) {
    check('setLassoTitle', await PluginNoteAPI.setLassoTitle({style}));
  },
};
