import fs from 'fs';
import path from 'path';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngSize(file: string) {
  const buf = fs.readFileSync(path.join(__dirname, '..', file));
  expect(buf.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  return {width: buf.readUInt32BE(16), height: buf.readUInt32BE(20)};
}

describe('InkHub cover', () => {
  it('full cover is a 1920×2560 PNG (Manta portrait)', () => {
    expect(pngSize('docs/cover/cover.png')).toEqual({width: 1920, height: 2560});
  });

  it('small cover is a 480×640 PNG', () => {
    expect(pngSize('docs/cover/cover-small.png')).toEqual({width: 480, height: 640});
  });
});
