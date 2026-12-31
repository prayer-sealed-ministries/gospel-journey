import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { renderPage } from './src/render';
import { SITE_NAME, SITE_URL } from './src/site';

/** Every HTML file in the project root is a page. */
const htmlFiles = readdirSync(import.meta.dirname).filter((file) => file.endsWith('.html'));

/** Shown in place of a page that is not saved; not a page to search for or share. */
const OFFLINE_PAGE = 'offline.html';

const pageUrl = (file: string) => (file === 'index.html' ? SITE_URL : SITE_URL + file);

function requireMatch(html: string, pattern: RegExp, what: string, file: string): string {
  const value = html.match(pattern)?.[1];
  if (!value) {
    throw new Error(`${file} is missing ${what}.`);
  }
  return value.trim();
}

/**
 * Renders each page into its HTML file and adds canonical and link-preview tags
 * from the file's own <title> and description. Also writes sitemap.xml.
 */
function staticPages(): Plugin {
  return {
    name: 'gospel-journey-static-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const file = filename.split('/').pop() ?? '';
        const page = requireMatch(html, /<body data-page="([^"]+)"/, 'data-page', file);
        const title = requireMatch(html, /<title>([^<]+)<\/title>/, 'a title', file);
        const description = requireMatch(html, /<meta\s+name="description"\s+content="([^"]+)"/, 'a description', file);
        const slug = file.replace(/\.html$/, '');
        const image = existsSync(`${import.meta.dirname}/public/og/${slug}.png`) ? slug : 'index';

        const head = `
    <link rel="preload" href="/fonts/source-serif-4-v15-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/cinzel-v26-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/src/style.css" />
    <link rel="icon" type="image/png" sizes="48x48" href="/icons/favicon-48.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="apple-mobile-web-app-title" content="${SITE_NAME}" />
    <link rel="canonical" href="${pageUrl(file)}" />
    <meta name="theme-color" content="#08131f" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${title.replace(` | ${SITE_NAME}`, '')}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${pageUrl(file)}" />
    <meta property="og:image" content="${SITE_URL}og/${image}.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script>document.documentElement.classList.add('js')</script>
  </head>`;

        // Replacer functions, so "$" in page content is never read as a pattern.
        return html
          .replace('</head>', () => head.trimStart())
          .replace('<div id="app"></div>', () => `<div id="app">${renderPage(page)}</div>`);
      },
    },
    generateBundle() {
      const urls = htmlFiles.filter((file) => file !== OFFLINE_PAGE).map((file) => `  <url><loc>${pageUrl(file)}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

/** What the pages need offline. Share pictures and install icons are left out. */
const isSavedOffline = (path: string) =>
  /^[^/]+\.html$|^assets\/|^fonts\/.+\.woff2$/.test(path) ||
  ['favicon.svg', 'icons/favicon-48.png', 'manifest.webmanifest'].includes(path);

/**
 * Writes sw.js once the site is complete, listing every file to save with a hash of
 * its content. Any change to any of them gives the saved set a new name.
 */
function serviceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'gospel-journey-service-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, encoding: 'utf8' })
        .filter(isSavedOffline)
        .sort()
        .map((path) => [path, `sha256-${createHash('sha256').update(readFileSync(join(outDir, path))).digest('base64')}`]);
      const source = readFileSync(join(import.meta.dirname, 'src/service-worker.js'), 'utf8');
      const list = JSON.stringify(files, null, 2);
      const version = createHash('sha256').update(source + list).digest('hex').slice(0, 12);
      writeFileSync(
        join(outDir, 'sw.js'),
        source.replace('__VERSION__', () => version).replace('__FILES__', () => list),
      );
    },
  };
}

export default defineConfig({
  // Relative asset URLs keep the site portable for GitHub Pages project sites.
  base: './',
  plugins: [staticPages(), serviceWorker()],
  build: {
    rollupOptions: { input: htmlFiles },
  },
});
