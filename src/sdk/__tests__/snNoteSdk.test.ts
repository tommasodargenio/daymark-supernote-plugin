import {PluginCommAPI, PluginNoteAPI} from 'sn-plugin-lib';
import {snNoteSdk} from '../snNoteSdk';
import {SdkError} from '../noteSdk';

const ok = (result: unknown = true) => ({success: true, result});
const fail = (code: number, message: string) => ({success: false, error: {code, message}});
const rect = {left: 96, top: 128, right: 330, bottom: 214};

const mocked = (fn: unknown) => fn as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe('snNoteSdk.insertText', () => {
  it('passes the text box with the fixed plain-text options', async () => {
    mocked(PluginNoteAPI.insertText).mockResolvedValue(ok());
    await snNoteSdk.insertText({text: '02-12-2026', rect, fontSize: 36, bold: false, italic: false});
    expect(PluginNoteAPI.insertText).toHaveBeenCalledWith({
      textContentFull: '02-12-2026',
      textRect: rect,
      fontSize: 36,
      textAlign: 0,
      textBold: 0,
      textItalics: 0,
      textFrameWidthType: 1,
      textFrameStyle: 0,
      textEditable: 0,
    });
  });

  it('passes size, bold and italic as the text box flags', async () => {
    mocked(PluginNoteAPI.insertText).mockResolvedValue(ok());
    await snNoteSdk.insertText({text: 'x', rect, fontSize: 86, bold: true, italic: true});
    expect(PluginNoteAPI.insertText).toHaveBeenCalledWith(
      expect.objectContaining({fontSize: 86, textBold: 1, textItalics: 1}),
    );
  });

  it('turns an SDK error response into SdkError with the same code', async () => {
    mocked(PluginNoteAPI.insertText).mockResolvedValue(fail(107, 'bad rect'));
    await expect(snNoteSdk.insertText({text: 'x', rect, fontSize: 36, bold: false, italic: false})).rejects.toEqual(
      new SdkError(107, 'bad rect'),
    );
  });

  it('treats a missing response as an error', async () => {
    mocked(PluginNoteAPI.insertText).mockResolvedValue(undefined);
    await expect(snNoteSdk.insertText({text: 'x', rect, fontSize: 36, bold: false, italic: false})).rejects.toBeInstanceOf(SdkError);
  });
});

describe('snNoteSdk.lasso', () => {
  it('lassoes the rect', async () => {
    mocked(PluginCommAPI.lassoElements).mockResolvedValue(ok());
    await snNoteSdk.lasso(rect);
    expect(PluginCommAPI.lassoElements).toHaveBeenCalledWith(rect);
  });

  it('result false (nothing selected) is an error', async () => {
    mocked(PluginCommAPI.lassoElements).mockResolvedValue(ok(false));
    await expect(snNoteSdk.lasso(rect)).rejects.toBeInstanceOf(SdkError);
  });
});

describe('snNoteSdk.setHeading', () => {
  it('sets the lassoed elements as a title with the style', async () => {
    mocked(PluginNoteAPI.setLassoTitle).mockResolvedValue(ok());
    await snNoteSdk.setHeading(2);
    expect(PluginNoteAPI.setLassoTitle).toHaveBeenCalledWith({style: 2});
  });

  it('main-layer error keeps code 810', async () => {
    mocked(PluginNoteAPI.setLassoTitle).mockResolvedValue(
      fail(810, 'This API can be called only on the main layer!'),
    );
    await expect(snNoteSdk.setHeading(2)).rejects.toMatchObject({code: 810});
  });
});

describe('snNoteSdk.getPageSize', () => {
  it('uses the display size', async () => {
    mocked(PluginCommAPI.getPageDisplaySize).mockResolvedValue(ok({width: 1404, height: 1872}));
    expect(await snNoteSdk.getPageSize()).toEqual({width: 1404, height: 1872});
  });

  it.each([
    ['error response', fail(1, 'x')],
    ['no response', undefined],
    ['nonsense size', ok({width: 0, height: 'big'})],
  ])('falls back to the Manta page on %s', async (_label, response) => {
    mocked(PluginCommAPI.getPageDisplaySize).mockResolvedValue(response);
    expect(await snNoteSdk.getPageSize()).toEqual({width: 1920, height: 2560});
  });

  it('falls back when the call throws', async () => {
    mocked(PluginCommAPI.getPageDisplaySize).mockRejectedValue(new Error('native'));
    expect(await snNoteSdk.getPageSize()).toEqual({width: 1920, height: 2560});
  });
});
