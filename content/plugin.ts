import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createServer, type Plugin, type ViteDevServer } from 'vite';
import type { BlogPage } from '../src/blog/render';
import { pagesOf } from '../src/pages';
import { agentFilesFor } from './agents';
import { blogDataFor, blogTextsFor, listed, loadPosts, redirectsFor, rssFor } from './blog';
import { parseContent, type SiteContent } from './schema';
import { blogHeadFor, headFor, robotsFor, sitemapFor } from './seo';

const CONTENT_FILE = path.resolve('content/site.yaml');
const HEAD_BLOCK = /<!--head-->[\s\S]*<!--\/head-->/;
const EMPTY_ROOT = '<div id="root"></div>';

/** Content whose pictures and videos all exist in public/. */
const checkedContent = (source: string) => {
  const content = parseContent(source);
  const sections = [...content.journey.sections, ...content.peacedrop.sections];
  const logos = [content.journey.logo, content.peacedrop.logo].flatMap(logo => (logo ? [logo.image] : []));
  const files = sections.flatMap(section => [
    ...(section.videos ?? []).map(video => `/media/youtube/${video.youtube}.webp`),
    ...(section.visuals ?? []).flatMap(visual => [visual.image, ...(visual.loop ? [visual.loop] : [])]),
  ]);
  const missing = [...logos, ...files].filter(file => !existsSync(path.join('public', file)));
  if (missing.length > 0) {
    throw new Error(`Missing files in public/:\n  ${missing.join('\n  ')}\nFor YouTube preview images, run: npm run video-images`);
  }
  return withBlogNumbers(content);
};

/** Fills in {blog.posts} and the like, so the numbers on the page never get old. */
const withBlogNumbers = (content: SiteContent): SiteContent => {
  const posts = listed(loadPosts(content));
  const years = posts.map(post => post.date.slice(0, 4)).sort();
  const words = posts.reduce((sum, post) => sum + post.markdown.split(/\s+/).length, 0);
  const numbers: Record<string, string> = {
    posts: String(posts.length),
    english: String(posts.filter(post => post.lang === 'en').length),
    turkish: String(posts.filter(post => post.lang === 'tr').length),
    words: `${(Math.floor(words / 1000) * 1000).toLocaleString('en')}+`,
    comments: String(posts.reduce((sum, post) => sum + post.comments.length, 0)),
    since: years[0],
    years: `${years[0]} to ${years.at(-1)}`,
    span: String(Number(years.at(-1)) - Number(years[0])),
  };
  return JSON.parse(
    JSON.stringify(content).replace(/\{blog\.(\w+)\}/g, (match, name: string) => {
      if (!numbers[name]) throw new Error(`content/site.yaml: ${match} is unknown. Use one of: ${Object.keys(numbers).join(', ')}`);
      return numbers[name];
    }),
  );
};

const readContent = () => checkedContent(readFileSync(CONTENT_FILE, 'utf8'));

/** Files made from the content, by address: texts for AI agents, and the blog's feed and texts. */
const textFilesFor = (content: SiteContent, posts = loadPosts(content)): Record<string, string> => ({
  ...agentFilesFor(content),
  ...blogTextsFor(content, posts),
  '/blog.json': blogDataFor(content, posts),
  '/rss.xml': rssFor(content, posts),
  '/rss-en.xml': rssFor(content, posts.filter(post => post.lang === 'en'), '/rss-en.xml'),
  '/rss-tr.xml': rssFor(content, posts.filter(post => post.lang === 'tr'), '/rss-tr.xml'),
});

const renderBlog = async (server: ViteDevServer, content: SiteContent) =>
  (await server.ssrLoadModule('/src/blog/render.tsx')).blogPagesOf(loadPosts(content)) as BlogPage[];

const blogHtml = (template: string, content: SiteContent, page: BlogPage) =>
  template
    .replace('<html lang="tr">', `<html lang="${page.lang}">`)
    .replace(HEAD_BLOCK, () => blogHeadFor(content, page))
    .replace(EMPTY_ROOT, () => page.html());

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
      // Drafts show in "npm run dev" only. The build and the tests start a server without its own port.
      if (!process.env.VITEST && !server.config.server.middlewareMode) process.env.BLOG_DRAFTS = '1';
      server.middlewares.use((request, response, next) => {
        const address = request.url?.split('?')[0] ?? '';
        const type = { '.txt': 'text/plain', '.json': 'application/json', '.xml': 'application/xml' }[path.extname(address)];
        const file = type && textFilesFor(readContent())[address];
        if (file) {
          response.setHeader('Content-Type', `${type}; charset=utf-8`);
          response.end(file);
          return;
        }
        if (!/^\/(blog(?:\/.*)?|404|(?:category|tag|series)\/.+|\d{4}\/\d\d\/\d\d\/.+)$/.test(address) || path.extname(address)) return next();
        const content = readContent();
        renderBlog(server, content)
          .then(async pages => {
            const page = pages.find(item => item.address.replace(/\/$/, '') === address.replace(/\/$/, '')) ?? pages.at(-1)!;
            response.statusCode = page.hidden ? 404 : 200;
            response.setHeader('Content-Type', 'text/html; charset=utf-8');
            response.end(await server.transformIndexHtml(address, blogHtml(readFileSync('blog.html', 'utf8'), content, page)));
          })
          .catch(next);
      });
    },
    transformIndexHtml(html) {
      const content = readContent();
      const home = pagesOf(content).find(page => page.address === '/')!;
      return html.includes('/src/blog/') || !HEAD_BLOCK.test(html) ? html : html.replace(HEAD_BLOCK, () => `<!--head-->${headFor(content, home)}<!--/head-->`);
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
      const blogTemplate = readFileSync(path.join(outDir, 'blog.html'), 'utf8');
      if ([template, blogTemplate].some(html => !HEAD_BLOCK.test(html) || !html.includes(EMPTY_ROOT))) {
        throw new Error('index.html and blog.html must keep their <!--head--> block and <div id="root"></div>');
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
      const showsDrafts = process.env.BLOG_DRAFTS === '1';
      const posts = loadPosts(content);
      const writePage = (address: string, html: string) => {
        const file = path.join(outDir, address);
        mkdirSync(file, { recursive: true });
        writeFileSync(path.join(file, 'index.html'), html);
        // Servers that look for page.html first can then answer /page without a redirect to /page/.
        if (!address.endsWith('/')) writeFileSync(`${file}.html`, html);
      };
      let blogPages: BlogPage[] = [];
      rmSync(path.join(outDir, 'blog.html'));
      try {
        const { render } = await server.ssrLoadModule('/src/prerender.tsx');
        for (const page of pagesOf(content)) {
          const html = template
            .replace(HEAD_BLOCK, () => headFor(content, page))
            .replace(EMPTY_ROOT, () => `<div id="root">${render(page.address)}</div>`);
          writePage(page.address, html);
        }
        blogPages = await renderBlog(server, content);
        if (!showsDrafts && blogPages.some(page => page.post?.draft)) throw new Error('A draft post was about to be published');
        for (const page of blogPages) {
          if (page.hidden) writeFileSync(path.join(outDir, `${page.address}.html`), blogHtml(blogTemplate, content, page));
          else writePage(page.address, blogHtml(blogTemplate, content, page));
        }
      } finally {
        await server.close();
      }
      writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapFor(content, blogPages));
      writeFileSync(path.join(outDir, 'redirects.map'), redirectsFor(content, posts));
      writeFileSync(path.join(outDir, 'robots.txt'), robotsFor(content));
      for (const [address, text] of Object.entries(textFilesFor(content, posts))) {
        const file = path.join(outDir, address);
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, text);
      }
    },
  };
}
