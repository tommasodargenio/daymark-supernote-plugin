import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const images = [...readme.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);

describe('README screenshots', () => {
  it('shows the heading styles, the table of contents and both settings screens', () => {
    expect(images).toEqual([
      'docs/screenshots/heading-styles.png',
      'docs/screenshots/toc.png',
      'docs/screenshots/settings.png',
      'docs/screenshots/settings-time.png',
    ]);
  });

  it.each(images)('%s exists', img => {
    expect(fs.existsSync(path.join(root, img))).toBe(true);
  });

  it('every screenshot in the folder is used', () => {
    const files = fs.readdirSync(path.join(root, 'docs/screenshots')).map(f => `docs/screenshots/${f}`);
    expect(files.sort()).toEqual([...images].sort());
  });
});

describe('contributing', () => {
  it('README links to CONTRIBUTING.md, which exists', () => {
    expect(readme).toMatch(/## Contributing[\s\S]*\]\(CONTRIBUTING\.md\)/);
    expect(fs.existsSync(path.join(root, 'CONTRIBUTING.md'))).toBe(true);
  });

  it('has a pull request template that asks for the linked issue', () => {
    const tpl = path.join(root, '.github/pull_request_template.md');
    expect(fs.existsSync(tpl)).toBe(true);
    expect(fs.readFileSync(tpl, 'utf8')).toMatch(/issue/i);
  });
});
