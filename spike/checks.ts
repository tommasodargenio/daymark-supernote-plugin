import {PluginCommAPI, PluginFileAPI, PluginManager, PluginNoteAPI} from 'sn-plugin-lib';
import RNFS from 'react-native-fs';

export const log: string[] = [];

const short = (v: unknown) => {
  let s: string;
  try {
    s = JSON.stringify(v);
  } catch (e) {
    s = String(v);
  }
  return s && s.length > 400 ? s.slice(0, 400) + '…' : s;
};

async function step(label: string, fn: () => Promise<unknown>) {
  try {
    const r = await fn();
    log.push(`${label} -> ${short(r)}`);
    return r as any;
  } catch (e) {
    log.push(`${label} THREW ${String((e as Error)?.message ?? e)}`);
    return null;
  }
}

const box = (text: string, left: number, top: number, right: number, bottom: number) =>
  PluginNoteAPI.insertText({
    textContentFull: text,
    textRect: {left, top, right, bottom},
    fontSize: 36,
    textAlign: 0,
    textBold: 0,
    textItalics: 0,
    textFrameWidthType: 1,
    textFrameStyle: 0,
    textEditable: 0,
  });

const res = (r: any) => (r && typeof r === 'object' && 'result' in r ? r.result : r);

export async function runNoteChecks(): Promise<void> {
  log.push(`--- run ${new Date().toISOString()}`);
  // Q1 coordinate space
  await step('Q1 getPageDisplaySize', () => PluginCommAPI.getPageDisplaySize());
  const path = res(await step('Q1 getCurrentFilePath', () => PluginCommAPI.getCurrentFilePath()));
  const page = res(await step('Q1 getCurrentPageNum', () => PluginCommAPI.getCurrentPageNum()));
  if (typeof path === 'string' && typeof page === 'number') {
    await step('Q1 getPageSize', () => PluginFileAPI.getPageSize(path, page));
  }
  await step('Q1 insertText date @100,100-600,200', () => box('02-12-2026', 100, 100, 600, 200));

  // Q2 lasso a text box
  await step('Q2 lassoElements 90,90-610,210', () =>
    PluginCommAPI.lassoElements({left: 90, top: 90, right: 610, bottom: 210}),
  );
  await step('Q2 getLassoElementTypeCounts', () => PluginCommAPI.getLassoElementTypeCounts());
  await step('Q2 getLassoElements', () => PluginCommAPI.getLassoElements());
  await step('Q2 getLassoRect', () => PluginCommAPI.getLassoRect());

  // Q3 text box -> title
  await step('Q3 setLassoTitle style 2', () => PluginNoteAPI.setLassoTitle({style: 2}));
  await step('Q3 getLassoTitles', () => PluginNoteAPI.getLassoTitles());

  // Q4 two boxes, one already a title
  await step('Q4 insertText time @100,220-400,300', () => box('23:59', 100, 220, 400, 300));
  await step('Q4 lassoElements 90,90-610,310', () =>
    PluginCommAPI.lassoElements({left: 90, top: 90, right: 610, bottom: 310}),
  );
  await step('Q4 getLassoElementTypeCounts', () => PluginCommAPI.getLassoElementTypeCounts());

  // Q7 width calibration
  await step('Q7 insert 0000000000', () => box('0000000000', 100, 400, 900, 480));
  await step('Q7 lasso', () => PluginCommAPI.lassoElements({left: 90, top: 390, right: 1000, bottom: 490}));
  await step('Q7 getLassoRect 10 zeros', () => PluginCommAPI.getLassoRect());
  await step('Q7 insert full stamp', () => box('02-12-2026 23:59:59', 100, 500, 1000, 580));
  await step('Q7 lasso', () => PluginCommAPI.lassoElements({left: 90, top: 490, right: 1200, bottom: 590}));
  await step('Q7 getLassoRect full stamp', () => PluginCommAPI.getLassoRect());

  // Q5: leave the first box selected and return; check by eye
  await step('Q5 lasso first box again', () =>
    PluginCommAPI.lassoElements({left: 90, top: 90, right: 610, bottom: 210}),
  );
  log.push('--- done');
}

export async function runStorageCheck(): Promise<void> {
  const dir = await step('Q8 getPluginDirPath', () => PluginManager.getPluginDirPath());
  if (typeof dir !== 'string') {
    log.push('Q8 no dir');
    return;
  }
  const file = `${dir}/probe.json`;
  await step('Q8 writeFile', () => RNFS.writeFile(file, '{"ok":1}', 'utf8'));
  await step('Q8 readFile', () => RNFS.readFile(file, 'utf8'));
  await step('Q8 moveFile', () => RNFS.moveFile(file, `${dir}/probe2.json`));
  await step('Q8 exists moved', () => RNFS.exists(`${dir}/probe2.json`));
}
