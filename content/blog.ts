import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked, type Tokens } from 'marked';
import { parse } from 'yaml';
import { z } from 'zod';
import { doi, doiLink, type SiteContent } from './schema';

// The blog: one Markdown file per post in content/blog, named 2021-05-18-the-address.md.
// Posts become plain HTML pages at /2021/05/18/the-address/, the addresses they had in WordPress.

const FOLDER = path.resolve('content/blog');
const FILE_NAME = /^(\d{4})-(\d{2})-(\d{2})-([a-z0-9-]+)\.md$/;

const link = z.string().regex(/^https:\/\/\S+$/, 'must be a full link starting with https://');

/** For research: what kind of work it is, where it was published, and its permanent address (DOI). */
const paper = z
  .strictObject({
    kind: z.enum(['article', 'report', 'course']),
    /** The journal, the publisher of a report, or the course and university. */
    in: z.string().min(1),
    volume: z.number().optional(),
    issue: z.number().optional(),
    pages: z.string().regex(/^\d+(-\d+)?$/, 'must look like "57-69"').optional(),
    issn: z.string().regex(/^\d{4}-\d{3}[\dX]$/, 'must look like "2147-9879"').optional(),
    doi: doi.optional(),
    /** The page and the file of the published version. */
    url: link.optional(),
    pdf: link.optional(),
    /** Other places that hold the same work. */
    copies: z.array(z.strictObject({ label: z.string().min(1), url: link })).optional(),
  })
  .refine(({ kind, volume, issue, pages, issn }) => kind === 'article' || [volume, issue, pages, issn].every(value => value === undefined), 'volume, issue, pages and issn belong to a journal article');

const frontmatter = z.strictObject({
  title: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Only needed to order posts of the same day. */
  time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional(),
  /** When it was really written, if the date in the address is wrong. A month is enough: "2013-01". */
  written: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'must look like 2013-01 or 2013-01-15, in quotes').optional(),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  lang: z.enum(['tr', 'en']),
  /** Not finished: shown only by npm run dev and npm run build:drafts. */
  draft: z.boolean().optional(),
  /** Still opens at its address, but is left out of lists, feeds, search engines and agent files. */
  unlisted: z.boolean().optional(),
  /** Personal: people find it in the blog's lists, but search engines, feeds and agent files leave it out. */
  readersOnly: z.boolean().optional(),
  section: z.enum(['essays', 'literature', 'notes', 'library', 'portfolio']),
  /** The address name of the post this one translates. */
  translationOf: z.string().optional(),
  description: z.string().min(1),
  categories: z.array(z.string()).min(1),
  tags: z.array(z.string()).optional(),
  /** The id of a series in content/site.yaml. Its posts are ordered by date. */
  series: z.string().optional(),
  image: z.string().startsWith('/').optional(),
  paper: paper.optional(),
  /** Earlier addresses of the post; they lead to it. */
  oldNames: z.array(z.string()).optional(),
});

const commentList = z.record(
  z.string(),
  z.array(z.strictObject({ id: z.number(), to: z.number().optional(), name: z.string(), date: z.string(), text: z.string() })),
);

export type Comment = z.infer<typeof commentList>[string][number];

export interface Post extends z.infer<typeof frontmatter> {
  name: string;
  address: string;
  markdown: string;
  comments: Comment[];
}

export type Section = SiteContent['blog']['sections'][number];

/** The date to show and sort by. */
export const shownDate = (post: Pick<Post, 'date' | 'written'>) => post.written ?? post.date;

/** The reference to a paper in APA style. */
export const citationFor = (author: string, siteUrl: string, post: Post & { paper: NonNullable<Post['paper']> }) => {
  const [family, ...given] = author.split(' ').reverse();
  const { kind, volume, issue, pages, doi, url } = post.paper;
  const source =
    kind === 'article' ? `${post.paper.in}${volume ? `, ${volume}` : ''}${issue ? `(${issue})` : ''}${pages ? `, ${pages.replace('-', '–')}` : ''}.` : `${post.paper.in}.`;
  const initials = given.reverse().map(name => `${name[0]}.`).join(' ');
  return { before: `${family}, ${initials} (${shownDate(post).slice(0, 4)}). ${post.title}. ${source}`, link: doi ? doiLink(doi) : (url ?? siteUrl + post.address) };
};

const withDrafts = () => process.env.BLOG_DRAFTS === '1';

const moment = (post: { date: string; time?: string; written?: string }) => `${shownDate(post)} ${post.time ?? ''}`;

/** Every post, newest first. Throws a readable message if a file breaks a rule. */
export const loadPosts = ({ blog }: SiteContent): Post[] => {
  const comments = commentList.parse(JSON.parse(readFileSync(path.join(FOLDER, 'comments.json'), 'utf8')));
  const known = new Set(blog.categories.map(category => category.id));
  const knownSeries = new Set(blog.series.map(series => series.id));
  const problems: string[] = [];

  const posts = readdirSync(FOLDER)
    .filter(file => file.endsWith('.md'))
    .flatMap(file => {
      const [, year, month, day, name] = file.match(FILE_NAME) ?? [];
      const [, head, markdown] = readFileSync(path.join(FOLDER, file), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
      if (!name || head === undefined) {
        problems.push(`${file}: must be named 2021-05-18-the-address.md and start with a --- block`);
        return [];
      }
      const checked = frontmatter.safeParse(parse(head));
      if (!checked.success) {
        problems.push(...checked.error.issues.map(issue => `${file}: ${issue.path.join('.')} ${issue.message}`));
        return [];
      }
      const post = checked.data;
      if (post.date !== `${year}-${month}-${day}`) problems.push(`${file}: the date in the name and in the file differ`);
      for (const id of post.categories) if (!known.has(id)) problems.push(`${file}: unknown category ${id}`);
      if (post.series && !knownSeries.has(post.series)) problems.push(`${file}: unknown series ${post.series}`);
      const images = [post.image, ...[...markdown.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)].map(match => match[1])];
      for (const image of images) {
        if (image && !existsSync(path.join('public', decodeURI(image)))) problems.push(`${file}: missing picture public${image}`);
      }
      return [{ ...post, name, address: `/${year}/${month}/${day}/${name}/`, markdown: markdown.trim(), comments: comments[name] ?? [] }];
    })
    .sort((a, b) => moment(b).localeCompare(moment(a)) || a.name.localeCompare(b.name));

  const names = new Set(posts.map(post => post.name));
  for (const post of posts) if (post.translationOf && !names.has(post.translationOf)) problems.push(`${post.name}: translationOf names an unknown post`);
  if (names.size < posts.length) problems.push('two posts have the same address name');
  for (const name of Object.keys(comments)) if (!names.has(name)) problems.push(`comments.json: no post is called ${name}`);
  if (problems.length > 0) throw new Error(`content/blog has ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  return withDrafts() ? posts : posts.filter(post => !post.draft);
};

/** The posts that belong in lists. */
export const listed = (posts: Post[]) => posts.filter(post => !post.unlisted);

/** The posts that search engines, feeds and agents may have. */
export const forMachines = (posts: Post[]) => listed(posts).filter(post => !post.readersOnly);

/** The same post in the other language, if there is one. */
export const translationFor = (posts: Post[], post: Post) =>
  posts.find(other => other.translationOf === post.name || other.name === post.translationOf);

/** Up to three posts that share the rarest tags, from the same section where possible. */
export const relatedTo = (posts: Post[], post: Post) => {
  const uses = new Map(tagsOf(posts).map(tag => [tag.id, tag.posts.length]));
  const own = new Set((post.tags ?? []).map(tagName));
  const alone = ['library', 'portfolio', 'literature'];
  return listed(posts)
    .filter(other => other !== post && other !== translationFor(posts, post) && !(post.series && other.series === post.series))
    .filter(other => other.section === post.section || ![post.section, other.section].some(id => alone.includes(id)))
    .map(other => {
      const shared = (other.tags ?? []).map(tagName).filter(tag => own.has(tag));
      const topics = other.categories.filter(id => id.includes('/') && post.categories.includes(id)).length;
      const score = shared.reduce((sum, tag) => sum + 1 / Math.log2(1 + uses.get(tag)!), 0) + topics * 0.4 + (other.lang === post.lang ? 0.1 : 0);
      return { other, score, related: shared.length + topics > 0 };
    })
    .filter(({ related }) => related)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ other }) => other);
};

/** Posts of a category and of the categories inside it. */
export const postsIn = (posts: Post[], id: string) =>
  posts.filter(post => post.categories.some(category => category === id || category.startsWith(`${id}/`)));

/** The posts of a series, from the first part to the last. */
export const partsOf = (posts: Post[], id: string) => posts.filter(post => post.series === id).reverse();

export const tagName = (tag: string) =>
  tag.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface Tag {
  id: string;
  name: string;
  posts: Post[];
}

/** Every tag with its posts. Only tags with two posts or more get a page. */
export const tagsOf = (posts: Post[]) => {
  const tags = new Map<string, Tag>();
  for (const post of listed(posts)) {
    for (const name of post.tags ?? []) {
      const tag = tags.get(tagName(name)) ?? { id: tagName(name), name, posts: [] };
      if (!tag.posts.includes(post)) tag.posts.push(post);
      tags.set(tag.id, tag);
    }
  }
  return [...tags.values()].sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name, 'tr'));
};

export const tagAddress = (id: string) => `/tag/${id}/`;

const escapeHtml = (value: string) =>
  value.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface Heading {
  id: string;
  text: string;
  /** 2 for a main heading, 3 for one under it. */
  level: number;
}

const VIDEO = /^https:\/\/(?:www\.)?(youtube|vimeo)\.com\/\S+$/;

const picture = ({ href, text }: Pick<Tokens.Image, 'href' | 'text'>) => `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async" />`;

/** A picture that opens in full size. Without a description it stays a plain picture, because a link needs a name. */
const openPicture = (image: Tokens.Image) => (image.text ? `<a href="${escapeHtml(image.href)}" target="_blank" rel="noopener">${picture(image)}</a>` : picture(image));

/** The post as HTML, with its headings. Raw HTML in a post is shown as text, never run. */
export const renderPost = (post: Post, watchLabel: string) => {
  const headings: Heading[] = [];
  // Old posts start at different heading levels. The first level becomes <h2>, under the title.
  const top = Math.min(...[...post.markdown.replace(/```[\s\S]*?```/g, '').matchAll(/^(#{1,6}) /gm)].map(match => match[1].length), 6);
  const html = new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      html: ({ text }) => escapeHtml(text),
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth - top + 2, 2), 6);
        const inner = this.parser.parseInline(tokens);
        const text = inner.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s*\[link\]$/i, '').trim();
        const name = tagName(text) || 'bolum';
        const id = headings.some(heading => heading.id === name) ? `${name}-${headings.length + 1}` : name;
        if (text) headings.push({ id, text, level: Math.min(level, 3) });
        return `<h${level} id="${id}">${inner}</h${level}>\n`;
      },
      paragraph({ tokens, text }: Tokens.Paragraph) {
        // Pictures alone in a paragraph: one becomes a figure, more become a gallery.
        const pictures = tokens.filter((token): token is Tokens.Image => token.type === 'image');
        const alone = pictures.length > 0 && tokens.every(token => token.type === 'image' || token.type === 'br' || token.raw.trim() === '');
        if (alone && pictures.length > 1) return `<div class="post-gallery">${pictures.map(openPicture).join('')}</div>\n`;
        if (alone) return `<figure>${openPicture(pictures[0])}${pictures[0].title ? `<figcaption>${escapeHtml(pictures[0].title)}</figcaption>` : ''}</figure>\n`;
        const video = text.trim().match(VIDEO);
        if (!video) return `<p>${this.parser.parseInline(tokens)}</p>\n`;
        const site = video[1] === 'vimeo' ? 'Vimeo' : 'YouTube';
        return `<p><a class="accent-button" href="${escapeHtml(text.trim())}" target="_blank" rel="noopener">▶ ${escapeHtml(watchLabel)} (${site})</a></p>\n`;
      },
      link({ href, tokens }) {
        const label = this.parser.parseInline(tokens);
        if (!/^(https?:\/\/|mailto:|\/|#)/.test(href)) return label;
        const outside = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
        return `<a class="text-link" href="${escapeHtml(href)}"${outside}>${label}</a>`;
      },
      image: picture,
      code: ({ text }) => `<pre tabindex="0"><code>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>\n`,
    },
  }).parse(post.markdown, { async: false });
  return { html, headings };
};

/** The feed that blog readers and podcast-style apps follow: the newest 20 posts. */
export const rssFor = ({ site, blog, about }: SiteContent, posts: Post[], address = '/rss.xml') => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>${escapeHtml(blog.searchTitle)}</title>
<link>${site.url}${blog.address}</link>
<description>${escapeHtml(blog.searchDescription)}</description>
<atom:link href="${site.url}${address}" rel="self" type="application/rss+xml" />
${forMachines(posts)
  .filter(post => !blog.sections.find(section => section.id === post.section)?.yearOnly)
  .slice(0, 20)
  .map(
    post => `<item><title>${escapeHtml(post.title)}</title><dc:language>${post.lang}</dc:language><link>${site.url}${post.address}</link><guid>${site.url}${post.address}</guid><pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate><description>${escapeHtml(post.description)}</description></item>`,
  )
  .join('\n')}
</channel>
</rss>
<!-- ${escapeHtml(about.name)} -->
`;

export const postTextAddress = (post: Post) => `${post.address.slice(0, -1)}.md.txt`;

/** The date in words an agent can trust: only the year when the rest is not certain. */
const dateText = (post: Post, section: Section) => (section.yearOnly ? `${post.date.slice(0, 4)} (only the year is certain)` : shownDate(post));

const paperFacts = (siteUrl: string, author: string, post: Post & { paper: NonNullable<Post['paper']> }) => {
  const { before, link: address } = citationFor(author, siteUrl, post);
  return [...(post.paper.doi ? [`DOI: ${doiLink(post.paper.doi)}`] : []), ...(post.paper.pdf ? [`Full text: ${post.paper.pdf}`] : []), `Cite as: ${before} ${address}`];
};

/** Plain-text copies of the posts and of the lists, for AI assistants and agents. */
export const blogTextsFor = ({ site, blog, about }: SiteContent, posts: Post[]): Record<string, string> => {
  const shown = forMachines(posts);
  const line = (post: Post) => `- ${dateText(post, sectionOf(post))} (${post.lang}): [${post.title}](${site.url}${postTextAddress(post)})`;
  const sectionOf = (post: Post) => blog.sections.find(section => section.id === post.section)!;
  const list = (title: string, address: string, intro: string, items: Post[]) => `# ${title}\n\nSource: ${site.url}${address}\n\n${intro}\n\n${items.map(line).join('\n')}\n`;

  const home = `# ${blog.searchTitle}\n\nSource: ${site.url}${blog.address}\n\n${blog.intro}\n\n## In English\n\n${shown.filter(post => post.lang === 'en' && post.section !== 'portfolio').map(line).join('\n')}\n\n## Sections\n\n${blog.sections
    .map(({ id, nameEn, descriptionEn }) => `- [${nameEn}](${site.url}/blog/${id}.md.txt): ${descriptionEn}`)
    .join('\n')}\n- [Every post](${site.url}${blog.archiveAddress.slice(0, -1)}.md.txt)\n`;

  return {
    [`${blog.address}.md.txt`]: home,
    [`${blog.turkish.address.slice(0, -1)}.md.txt`]: list(blog.turkish.searchTitle, blog.turkish.address, blog.turkish.intro, shown.filter(post => post.lang === 'tr')),
    [`${blog.archiveAddress.slice(0, -1)}.md.txt`]: list(blog.labels.tr.archive, blog.archiveAddress, blog.intro, shown),
    ...Object.fromEntries(
      blog.sections.map(({ id, nameEn, name, descriptionEn }) => [`/blog/${id}.md.txt`, list(`${nameEn} (${name})`, `/blog/${id}/`, descriptionEn, shown.filter(post => post.section === id))]),
    ),
    ...Object.fromEntries(
      shown.map(post => {
        const section = sectionOf(post);
        const other = translationFor(posts, post);
        const facts = [
          `Source: ${site.url}${post.address}`,
          section.quoted ? `Shared by: ${about.name}, who is not the author. The author is named in the text or title.` : `Author: ${about.name}`,
          `Date: ${dateText(post, section)}`,
          `Language: ${post.lang}`,
          `Section: ${section.nameEn}`,
          ...(post.paper ? paperFacts(site.url, about.name, { ...post, paper: post.paper }) : []),
          ...(section.note ? [`Note: ${section.note.en}`] : []),
          ...(other ? [`Other language: ${site.url}${postTextAddress(other)}`] : []),
        ];
        return [postTextAddress(post), `# ${post.title}\n\n${facts.join('\n')}\n\n${post.markdown.replace(/\]\(\//g, `](${site.url}/`)}\n`];
      }),
    ),
  };
};

/**
 * Every public post as data, for tools such as ownwire. Other programs depend on it: add fields, never rename them.
 * "shareable" is false for texts by other writers and for old portfolio work.
 */
export const blogDataFor = ({ site, blog }: SiteContent, posts: Post[]) => {
  const full = (address: string) => site.url + address;
  return JSON.stringify(
    {
      version: 1,
      posts: forMachines(posts).map(post => {
        const section = blog.sections.find(({ id }) => id === post.section)!;
        const other = translationFor(posts, post);
        return {
          name: post.name,
          url: full(post.address),
          text_url: full(postTextAddress(post)),
          title: post.title,
          description: post.description,
          lang: post.lang,
          date: section.yearOnly ? post.date.slice(0, 4) : shownDate(post),
          section: post.section,
          categories: post.categories,
          series: post.series ?? null,
          tags: post.tags ?? [],
          image: post.image ? full(post.image) : null,
          translation: other ? full(other.address) : null,
          shareable: !section.quoted && !section.yearOnly,
        };
      }),
    },
    null,
    1,
  );
};

/** "old address name, new address" for nginx: see docs/PLAYBOOK.md, "Old addresses". */
export const redirectsFor = ({ blog }: SiteContent, posts: Post[]) => {
  const targets = new Map(blog.redirects.map(({ from, to }) => [from, to]));
  // A tag with one post has no page of its own: its old address leads to that post.
  for (const tag of tagsOf(posts)) if (tag.posts.length === 1) targets.set(`tag/${tag.id}`, tag.posts[0].address);
  for (const post of posts) for (const name of post.oldNames ?? []) targets.set(name, post.address);
  for (const post of posts) targets.set(post.name, post.address);
  return `${[...targets].map(([name, address]) => `"${name}" "${address}";`).join('\n')}\n`;
};
