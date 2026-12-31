/**
 * Draws the picture shown when a page is shared (public/og/<page>.png), using each
 * page's own <title>. Run after adding a page or changing a title:
 *
 *   npm run og
 *
 * Needs Google Chrome. Set CHROME to its path if it is not in the usual place.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const work = mkdtempSync(join(tmpdir(), 'og-'));

const card = (title) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Source+Serif+4:wght@500&display=block">
<style>
  * { box-sizing: border-box; margin: 0 }
  body { width: 1200px; height: 630px; padding: 84px 90px; display: flex; flex-direction: column; justify-content: space-between;
         background: #0d1b2a; color: #fffaf0; border-left: 22px solid #f2cc7d; overflow: hidden; position: relative }
  h1 { font: 600 ${title.length > 28 ? 84 : 100}px/1.18 Cinzel, serif; max-width: 860px; text-wrap: balance }
  p { font: 500 36px/1.3 'Source Serif 4', serif; color: #f2cc7d }
  .v, .h { position: absolute; background: #1f3a57 }
  .v { right: 132px; top: 92px; width: 26px; height: 446px }
  .h { right: 26px; top: 206px; width: 238px; height: 26px }
</style>
<div class="v"></div><div class="h"></div>
<h1>${title}</h1><p>Gospel Journey &nbsp;·&nbsp; gospel.prayersealed.org</p>`;

try {
  for (const file of readdirSync(root).filter((name) => name.endsWith('.html') && name !== 'offline.html')) {
    const title = readFileSync(join(root, file), 'utf8').match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
    const heading = file === 'index.html' ? 'Who Is Jesus, and Why Did He Come?' : title.replace(' | Gospel Journey', '');
    const source = join(work, file);
    writeFileSync(source, card(heading));
    execFileSync(chrome, [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1200,630',
      '--virtual-time-budget=6000',
      `--user-data-dir=${join(work, 'profile')}`,
      `--screenshot=${join(root, 'public/og', file.replace('.html', '.png'))}`,
      `file://${source}`,
    ], { stdio: 'ignore' });
    console.log(file, '->', heading);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
