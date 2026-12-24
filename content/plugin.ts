import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createServer, type Plugin } from 'vite';
import { pagesOf } from '../src/pages';
import { agentFilesFor } from './agents';
import { parseContent } from './schema';
import { headFor, robotsFor, sitemapFor } from './seo';

const CONTENT_FILE = path.resolve('content/site.yaml');
const HEAD_BLOCK = /<!--head-->[\s\S]*<!--\/head-->/;
const EMPTY_ROOT = '<div id="root"></div>';

/** Content whose pictures and videos all exist in public/. */
const checkedContent = (source: string) => {
  const content = parseContent(source);
  const sections = [...content.journey.sections, ...content.peacedrop.sections];
  const files = sections.flatMap(section => [
    ...(section.videos ?? []).map(video => `/media/youtube/${video.youtube}.webp`),
    ...(section.visuals ?? []).flatMap(visual => [visual.image, ...(visual.loop ? [visual.loop] : [])]),
  ]);
  const missing = files.filter(file => !existsSync(path.join('public', file)));
  if (missing.length > 0) {
    throw new Error(`Missing files in public/:\n  ${missing.join('\n  ')}\nFor YouTube preview images, run: npm run video-images`);
  }
  return content;
};

const readContent = () => checkedContent(readFileSync(CONTENT_FILE, 'utf8'));

/** Loads content/site.yaml at build time, so no YAML parser or validator reaches the browser. */
export function siteContent(): Plugin {
  return {
    name: 'site-content',
    transform(source, id) {
      if (path.resolve(id.split('?')[0]) !== CONTENT_FILE) return;
      return { code: `export default ${JSON.stringify(checkedContent(source))}`, map: null };
    },
    // The build writes these files; the development server makes them on request.
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = /\.(txt|json)$/.test(request.url ?? '') && agentFilesFor(readContent())[request.url!];
        if (!file) return next();
        response.setHeader('Content-Type', `${request.url!.endsWith('.json') ? 'application/json' : 'text/plain'}; charset=utf-8`);
        response.end(file);
      });
    },
    transformIndexHtml(html) {
      const content = readContent();
      const home = pagesOf(content).find(page => page.address === '/')!;
      return html.replace(HEAD_BLOCK, () => `<!--head-->${headFor(content, home)}<!--/head-->`);
    },
  };
}

/** After the build, writes one complete HTML file per page, plus sitemap.xml, robots.txt and the text files for AI agents. */
export function prerenderPages(): Plugin {
  let outDir = '';
  return {
    name: 'prerender-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle(error) {
      if (error) return;
      const content = readContent();
      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8');
      if (!HEAD_BLOCK.test(template) || !template.includes(EMPTY_ROOT)) {
        throw new Error('index.html must keep its <!--head--> block and <div id="root"></div>');
      }

      const server = await createServer({
        configFile: false,
        mode: 'production',
        appType: 'custom',
        logLevel: 'error',
        plugins: [siteContent()],
        optimizeDeps: { noDiscovery: true },
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      });
      try {
        const { render } = await server.ssrLoadModule('/src/prerender.tsx');
        for (const page of pagesOf(content)) {
          const html = template
            .replace(HEAD_BLOCK, () => headFor(content, page))
            .replace(EMPTY_ROOT, () => `<div id="root">${render(page.address)}</div>`);
          const folder = path.join(outDir, page.address);
          mkdirSync(folder, { recursive: true });
          writeFileSync(path.join(folder, 'index.html'), html);
          // Servers that look for page.html first can then answer /page without a redirect to /page/.
          if (page.address !== '/') writeFileSync(`${folder}.html`, html);
        }
      } finally {
        await server.close();
      }
      writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapFor(content));
      writeFileSync(path.join(outDir, 'robots.txt'), robotsFor(content));
      for (const [address, text] of Object.entries(agentFilesFor(content))) {
        const file = path.join(outDir, address);
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, text);
      }
    },
  };
}
