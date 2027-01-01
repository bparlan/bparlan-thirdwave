import * as simpleIcons from 'simple-icons';
import { isMap, isSeq, LineCounter, parseDocument } from 'yaml';
import { z } from 'zod';
import { toAnchor } from '../src/anchor';
import { pagesOf } from '../src/pages';

// Rules for content/site.yaml. The build stops with a readable message if one is broken.

export const TAB_IDS = ['bio', 'active', 'journey', 'peacedrop', 'consult', 'partners', 'research', 'links', 'privacy'] as const;

const URL_PATTERN = /^(https?:\/\/[^\s/]+\.[^\s]+|mailto:[^\s@]+@[^\s@]+)$/;

// A page of this site, optionally with one project: /building#ownwire
const INTERNAL_PATTERN = /^\/[a-z0-9/-]*(#[a-z0-9-]+)?$/;

// YAML reads an unquoted 2026 as a number; accept it as text.
const text = z.preprocess(
  value => (typeof value === 'number' ? String(value) : value),
  z.string('must be text').trim().min(1, 'must not be empty'),
);

const url = z.string('must be a link').regex(URL_PATTERN, 'must be a full link starting with https:// or mailto:');

// Text that may contain **bold** and [label](link).
const richText = text.refine(
  value => [...value.matchAll(/\[[^\]]+\]\(([^)]*)\)/g)].every(
    match => URL_PATTERN.test(match[1]) || INTERNAL_PATTERN.test(match[1]),
  ),
  'contains a [label](link) whose link does not start with https://, mailto: or /',
);

const iconPaths = new Map(Object.values(simpleIcons).map(icon => [icon.slug, icon.path]));
// For brands without an icon there: a music note.
iconPaths.set('music', 'M9 3v11.1A4 4 0 1 0 11 17.5V8h8V3z');

// A simpleicons.org name, turned into its SVG path so only the icons in use reach the browser.
const icon = z
  .string()
  .refine(name => iconPaths.has(name), 'is not an icon name from https://simpleicons.org')
  .transform(name => iconPaths.get(name)!);

const tabId = z.enum(TAB_IDS, `must be one of: ${TAB_IDS.join(', ')}`);

const linkButton = z.strictObject({
  label: text,
  icon: icon.optional(),
  url: z
    .string()
    .refine(value => URL_PATTERN.test(value) || INTERNAL_PATTERN.test(value), 'must start with https:// or /')
    .optional(),
});

// A video on YouTube. "youtube" is the 11 characters after watch?v= in its address.
const video = z.strictObject({
  youtube: z.string().regex(/^[\w-]{11}$/, 'must be the 11 characters after "watch?v=" in the video address'),
  title: text,
  date: text,
  length: z.string().regex(/^(\d+:)?\d{1,2}:\d{2}$/, 'must look like 3:46 or 1:02:25, in quotes'),
  uploaded: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a date like 2026-12-23'),
  text: richText,
  credits: z.array(richText.refine(value => /^[^:[]+: ./.test(value), 'must look like "Role: Name"')).optional(),
});

const mediaFile = z.string().regex(/^\/media\/[\w./-]+$/, 'must be a file in public/media, written as /media/name.webp');

// Shows, talks and programmes, newest first.
const events = z.array(z.strictObject({ date: text, title: text, place: text, text: richText.optional(), url: url.optional() }));

const story = z.strictObject({
  heading: text,
  title: text,
  /** A logo in place of the written title. */
  logo: z.strictObject({ image: mediaFile, width: z.number(), height: z.number() }).optional(),
  intro: richText,
  sections: z.array(
    z.strictObject({
      title: text,
      text: richText.optional(),
      events: events.optional(),
      videos: z.array(video).optional(),
      visuals: z.array(z.strictObject({ image: mediaFile, loop: mediaFile.optional(), description: text })).optional(),
      links: z.array(linkButton).optional(),
    }),
  ),
  linksTitle: text,
  links: z.array(linkButton),
});

const address = z.string().regex(/^\/[a-z0-9-]*$/, 'must start with / and use only a-z, 0-9 and -');

const article = z.strictObject({
  address,
  tab: tabId,
  title: text,
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a date like 2026-12-23'),
  searchTitle: text,
  searchDescription: text,
  draft: z.boolean('must be true or false').optional(),
  summary: richText,
  sections: z.array(
    z
      .strictObject({ title: text, text: richText.optional(), list: z.array(richText).optional(), code: text.optional() })
      .refine(section => section.text || section.list || section.code, 'needs a "text", a "list" or a "code"'),
  ),
  links: z.array(linkButton).optional(),
});

// An agent that other agents can call over the A2A protocol. See docs/AGENT_ACCESS.md.
const agent = z.strictObject({
  name: text,
  description: text,
  version: text,
  endpoint: z.string().regex(/^https:\/\/[^\s/]+\.[^\s]+$/, 'must be a full link starting with https://'),
  skills: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/, 'must use only a-z, 0-9 and -'),
        name: text,
        description: text,
        tags: z.array(text).min(1),
        examples: z.array(text).optional(),
      }),
    )
    .min(1),
});

/** The permanent address of a research work, without https://doi.org/ in front. */
export const doi = z.string().regex(/^10\.\d{4,9}\/\S+$/, 'must look like 10.5281/zenodo.1234567, without https://doi.org/');
export const doiLink = (value: string) => `https://doi.org/${value}`;

const blogLabels = z.strictObject({
  allPosts: text,
  morePosts: text,
  previous: text,
  next: text,
  series: text,
  part: text.refine(value => value.includes('{part}') && value.includes('{parts}'), 'must contain {part} and {parts}'),
  sharedBy: text,
  related: text,
  otherLanguage: text,
  translated: text.refine(value => value.includes('{year}'), 'must contain {year}'),
  newsletterTitle: text,
  newsletterText: text,
  newsletterButton: text,
  watch: text,
  outdated: text.refine(value => value.includes('{year}'), 'must contain {year}'),
  index: text,
  tags: text,
  comments: text,
  reply: text,
  replySubject: text,
  share: text,
  copyLink: text,
  copied: text,
});

const categoryId = z.string().regex(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/, 'must look like blog or blog/bilisim');

const shape = z.strictObject({
  site: z.strictObject({
    url: z.string().regex(/^https:\/\/[^/\s]+$/, 'must look like https://bparlan.com, without a slash at the end'),
    headerName: text,
    headerWords: z.array(text).min(2, 'needs at least 2 words to rotate'),
    workspaceLabel: text,
    playLabel: text,
    comfort: z.strictObject({
      textSize: text,
      textSizes: z.array(text).length(3, 'needs exactly 3 words'),
      motion: text,
      motionOn: text,
      motionOff: text,
      colors: text,
      colorsDark: text,
      colorsLight: text,
    }),
    readMore: text,
  }),
  menu: z
    .array(
      z.strictObject({
        tab: tabId,
        address,
        label: text,
        description: text,
        searchTitle: text,
        searchDescription: text,
        shareImage: z.string().regex(/^\/[\w./-]+\.(jpg|png)$/, 'must be a .jpg or .png in public/, 1200 x 630 pixels').optional(),
        draft: z.boolean('must be true or false').optional(),
      }),
    )
    .min(1)
    .refine(items => new Set(items.map(item => item.tab)).size === items.length, 'lists the same tab twice')
    .refine(items => new Set(items.map(item => item.address)).size === items.length, 'uses the same address twice')
    .refine(items => items.some(item => item.address === '/'), 'needs one page with the address /'),
  about: z.strictObject({
    heading: text,
    handleLabel: text,
    handle: text,
    name: text,
    otherNames: z.array(text),
    headline: text,
    highlight: text,
    topics: z.array(text),
    bio: richText,
    rolesTitle: text,
    roles: z.array(text),
    locationsTitle: text,
    locations: z.array(text),
    newsletter: z.strictObject({
      title: text,
      text,
      button: text,
      signupUrl: z.string().startsWith('https://lists.bparlan.com/subscription/form', 'must be the newsletter page: https://lists.bparlan.com/subscription/form#…'),
    }),
  }),
  building: z.strictObject({
    heading: text,
    intro: richText,
    problemLabel: text,
    architectureLabel: text,
    soonLabel: text,
    openSourceLabel: text,
    groups: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]+$/, 'must use only a-z, 0-9 and -'), title: text, text })),
    projects: z.array(
      z.strictObject({
        title: text,
        group: text,
        status: text.optional(),
        /** Its code is public under an open-source license. */
        openSource: z.boolean('must be true or false').optional(),
        description: richText,
        /** Large numbers. {blog.posts} and the other {blog.…} words are counted at build time. */
        stats: z.array(z.strictObject({ value: text, label: text })).optional(),
        problem: text.optional(),
        architecture: text.optional(),
        notes: z.array(z.strictObject({ date: text, text: richText })).optional(),
        links: z.array(linkButton).optional(),
      }),
    ),
  }),
  articles: z.array(article),
  blog: z.strictObject({
    address,
    label: text,
    description: text,
    searchTitle: text,
    searchDescription: text,
    intro: richText,
    labels: z.strictObject({
      tr: blogLabels.extend({
        categories: text,
        allTags: text,
        archive: text,
        latest: text,
        sections: text,
        search: text,
        noResults: text,
        categoryDescription: text.refine(value => value.includes('{name}'), 'must contain {name}'),
      }),
      en: blogLabels.extend({ inEnglish: text, button: text, turkishArchive: text, posts: text }),
    }),
    turkish: z.strictObject({ address: z.string().startsWith('/blog/'), label: text, button: text, searchTitle: text, searchDescription: text, intro: richText }),
    archiveAddress: z.string().startsWith('/blog/'),
    sections: z.array(
      z.strictObject({
        id: z.enum(['essays', 'literature', 'notes', 'library', 'portfolio']),
        name: text,
        nameEn: text,
        description: text,
        descriptionEn: text,
        /** Shown above each post of the section, in its language. */
        note: z.strictObject({ tr: text, en: text }).optional(),
        /** The exact dates are not reliable, so only the year is shown. */
        yearOnly: z.boolean().optional(),
        /** Texts by other writers. */
        quoted: z.boolean().optional(),
      }),
    ),
    /** Where readers can share a post. {url}, {title} and {description} are filled in. */
    shareTo: z.array(
      z.strictObject({
        name: text,
        link: z.string().regex(/^(https:\/\/|mailto:)\S+$/, 'must be a link without spaces').refine(value => value.includes('{url}'), 'must contain {url}'),
      }),
    ),
    /** The box above a research paper. */
    paper: z.strictObject({ article: text, report: text, course: text, doi: text, read: text, pdf: text, cite: text, copies: text }),
    notFound: z.strictObject({ title: text, text, textTr: text }),
    categories: z.array(z.strictObject({ id: categoryId, name: text, description: text.optional() })),
    series: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]+$/, 'must use only a-z, 0-9 and -'), name: text, description: text.optional() })),
    agingCategories: z.array(categoryId),
    redirects: z.array(z.strictObject({ from: z.string().regex(/^(tag\/)?[\w.-]+$/, 'must be the last part of an address'), to: z.string().regex(/^\/[\w./-]*$/, 'must start with /') })),
  }),
  agent: agent.optional(),
  journey: story,
  peacedrop: story,
  consult: z.strictObject({
    heading: text,
    intro: richText,
    bookingUrl: url,
    services: z.array(z.strictObject({ title: text, duration: text, description: text, button: text })),
    walletsTitle: text,
    copyButton: text,
    copiedMessage: text,
    wallets: z
      .array(
        z.strictObject({
          symbol: text,
          name: text,
          note: text,
          address: z.string('must be text').regex(/^([A-Za-z0-9]{26,}|[a-z0-9_-]+(\.[a-z0-9_-]+)*\.near)$/, 'does not look like a wallet address'),
        }),
      )
      .refine(items => new Set(items.map(item => item.symbol)).size === items.length, 'lists the same symbol twice'),
  }),
  partners: z.strictObject({
    heading: text,
    intro: richText,
    button: text,
    items: z.array(z.strictObject({ name: text, role: text, description: richText, url: url.optional() })),
  }),
  research: z.strictObject({
    heading: text,
    intro: richText,
    button: text,
    items: z.array(z.strictObject({ title: text, summary: text, url: url.optional(), doi: doi.optional(), date: text.optional() })),
    talksTitle: text,
    talks: events,
  }),
  links: z.strictObject({
    heading: text,
    intro: richText,
    searchPlaceholder: text,
    noResults: text,
    items: z.array(
      z.strictObject({
        name: text,
        url,
        icon: icon.optional(),
        category: z.enum(
          ['Social', 'Media', 'Writing', 'Community', 'Formality', 'Aggregator'],
          'must be one of: Social, Media, Writing, Community, Formality, Aggregator',
        ),
        description: text.optional(),
      }),
    ),
  }),
  privacy: z.strictObject({
    heading: text,
    updatedLabel: text,
    updated: text,
    sections: z.array(
      z
        .strictObject({ title: text, text: richText.optional(), list: z.array(richText).optional() })
        .refine(section => section.text || section.list, 'needs a "text" or a "list"'),
    ),
    contactTitle: text,
    contact: z.array(z.strictObject({ label: text, value: text, url: url.optional() })),
  }),
  footer: z.strictObject({
    links: z.array(
      z
        .strictObject({ label: text, description: text.optional(), url: url.optional(), tab: tabId.optional() })
        .refine(link => Boolean(link.url) !== Boolean(link.tab), 'needs either a "url" or a "tab", not both'),
    ),
    copyright: text,
    statusLink: z.strictObject({ label: text, url }),
  }),
  tracking: z.strictObject({
    googleTagId: z
      .string()
      .regex(/^(GTM|G)-[A-Z0-9]+$/, 'must look like GTM-XXXXXXX or G-XXXXXXXXXX')
      .optional(),
    consent: z.strictObject({ title: text, message: text, privacyLink: text, accept: text, decline: text, change: text }),
  }),
});

// Every link inside the site must lead to a page, and to a project if it names one.
export const contentSchema = shape.superRefine((content, context) => {
  const addresses = new Set([...pagesOf(content).map(page => page.address), content.blog.address, content.blog.turkish.address]);
  if (addresses.size < content.menu.length + content.articles.length + 2) {
    context.addIssue({ code: 'custom', path: ['articles'], message: 'use an address that another page already has' });
  }
  const groups = new Set(content.building.groups.map(group => group.id));
  content.building.projects.forEach((project, i) => {
    if (!groups.has(project.group)) {
      context.addIssue({ code: 'custom', path: ['building', 'projects', i, 'group'], message: `must be one of: ${[...groups].join(', ')}` });
    }
  });
  const building = content.menu.find(item => item.tab === 'active')?.address;
  const anchors = new Set(content.building.projects.map(project => toAnchor(project.title)));

  const visit = (value: unknown, path: PropertyKey[]) => {
    if (typeof value === 'string') {
      const inText = [...value.matchAll(/\]\((\/[^)]*)\)/g)].map(match => match[1]);
      const links = path.at(-1) === 'url' && value.startsWith('/') ? [value] : inText;
      for (const link of links) {
        const [address, anchor] = link.split('#');
        if (!addresses.has(address) || (anchor && !(address === building && anchors.has(anchor)))) {
          context.addIssue({ code: 'custom', path, message: `links to ${link}, which does not exist` });
        }
      }
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) visit(child, [...path, Array.isArray(value) ? Number(key) : key]);
    }
  };
  visit(content, []);

  content.footer.links.forEach((link, i) => {
    if (link.tab && !content.menu.some(item => item.tab === link.tab)) {
      context.addIssue({ code: 'custom', path: ['footer', 'links', i, 'tab'], message: 'is not a page in the menu' });
    }
  });
});

export type SiteContent = z.infer<typeof contentSchema>;

/** Turns the YAML source into checked content, or throws listing every problem with its line. */
export function parseContent(source: string): SiteContent {
  const lineCounter = new LineCounter();
  const doc = parseDocument(source, { lineCounter });

  if (doc.errors.length > 0) {
    throw new Error(`content/site.yaml is not valid YAML:\n${doc.errors.map(error => error.message).join('\n')}`);
  }

  const result = contentSchema.safeParse(doc.toJS());
  if (result.success) return result.data;

  // For a missing field, point at the closest parent that exists.
  const lineOf = (path: PropertyKey[]) => {
    for (let depth = path.length; depth > 0; depth--) {
      const parent = depth === 1 ? doc.contents : doc.getIn(path.slice(0, depth - 1), true);
      const key = path[depth - 1];
      const node = isMap(parent)
        ? parent.items.find(pair => String(pair.key) === key)?.key
        : isSeq(parent)
          ? parent.items[key as number]
          : undefined;
      const range = (node as { range?: [number, number, number] } | undefined)?.range;
      if (range) return lineCounter.linePos(range[0]).line;
    }
    return 1;
  };

  const problems = result.error.issues.map(issue => {
    const unknownKeys = issue.code === 'unrecognized_keys' ? issue.keys : [];
    const path = unknownKeys.length > 0 ? [...issue.path, unknownKeys[0]] : issue.path;
    const missing = path.length > 0 && !doc.hasIn(path);
    const message =
      unknownKeys.length > 0 ? `unknown field (${unknownKeys.join(', ')})` : missing ? 'is missing' : issue.message;
    return `  line ${lineOf(path)}: ${path.join('.')} ${message}`;
  });
  throw new Error(`content/site.yaml has ${problems.length} problem(s):\n${problems.join('\n')}`);
}
