/**
 * Draws the app and browser-tab icons from one design. Run after changing it:
 *
 *   npm run icons
 *
 * Needs Google Chrome. Set CHROME to its path if it is not in the usual place.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const publicDir = join(import.meta.dirname, '../public');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const svg = ({ corner, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${corner}" fill="#0d1b2a"/>
  <g fill="#f2cc7d" transform="translate(256 256) scale(${scale})">
    <rect x="-25" y="-172" width="50" height="344" rx="6"/>
    <rect x="-116" y="-86" width="232" height="50" rx="6"/>
  </g>
</svg>
`;

const rounded = svg({ corner: 104, scale: 1 });
// Phones crop these to their own shape: no transparent corners, and the cross
// stays inside the middle 80% that is never cut off.
const fullBleed = svg({ corner: 0, scale: 0.88 });

const icons = [
  { file: 'icons/icon-192.png', size: 192, art: rounded },
  { file: 'icons/icon-512.png', size: 512, art: rounded },
  { file: 'icons/maskable-192.png', size: 192, art: fullBleed },
  { file: 'icons/maskable-512.png', size: 512, art: fullBleed },
  { file: 'icons/favicon-48.png', size: 48, art: rounded },
  { file: 'apple-touch-icon.png', size: 180, art: fullBleed },
];

const work = mkdtempSync(join(tmpdir(), 'icons-'));
try {
  const page = join(work, 'icons.html');
  writeFileSync(
    page,
    `<!doctype html><body><script>
      for (const { size, art } of ${JSON.stringify(icons)}) {
        const image = new Image();
        const slot = document.body.appendChild(document.createElement('pre'));
        image.onload = () => {
          const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
          canvas.getContext('2d').drawImage(image, 0, 0, size, size);
          slot.textContent = canvas.toDataURL('image/png');
        };
        image.src = 'data:image/svg+xml,' + encodeURIComponent(art);
      }
    </script>`,
  );
  const dom = execFileSync(
    chrome,
    ['--headless', '--disable-gpu', '--virtual-time-budget=4000', `--user-data-dir=${join(work, 'profile')}`, '--dump-dom', `file://${page}`],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
  );
  const images = [...dom.matchAll(/<pre>data:image\/png;base64,([^<]+)<\/pre>/g)];
  if (images.length !== icons.length) {
    throw new Error(`Chrome drew ${images.length} of ${icons.length} icons.`);
  }
  mkdirSync(join(publicDir, 'icons'), { recursive: true });
  icons.forEach(({ file }, index) => {
    writeFileSync(join(publicDir, file), Buffer.from(images[index][1], 'base64'));
    console.log(file);
  });
  writeFileSync(join(publicDir, 'favicon.svg'), rounded);
  console.log('favicon.svg');
} finally {
  rmSync(work, { recursive: true, force: true });
}
