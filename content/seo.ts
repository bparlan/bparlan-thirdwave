import { type Article, pagesOf, type SitePage } from '../src/pages';
import { textAddress } from './agents';
import type { SiteContent } from './schema';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Groups whose links are personal profiles, as opposed to communities or link lists.
const PROFILE_CATEGORIES = ['Social', 'Media', 'Writing', 'Formality'];

const personData = ({ site, about, links }: SiteContent, page: SitePage) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${site.url}/`,
  mainEntity: {
    '@type': 'Person',
    '@id': `${site.url}/#person`,
    name: about.name,
    alternateName: about.otherNames,
    url: `${site.url}/`,
    description: page.searchDescription,
    jobTitle: about.roles,
    knowsAbout: about.topics,
    homeLocation: { '@type': 'Country', name: 'Cyprus' },
    sameAs: links.items.filter(link => PROFILE_CATEGORIES.includes(link.category)).map(link => link.url),
  },
});

const servicesData = ({ site, about, consult }: SiteContent) => ({
  '@context': 'https://schema.org',
  '@graph': consult.services.map(service => ({
    '@type': 'Service',
    name: service.title,
    description: service.description,
    provider: { '@type': 'Person', '@id': `${site.url}/#person`, name: about.name },
    url: consult.bookingUrl,
  })),
});

const articleData = ({ site, about }: SiteContent, article: Article) => ({
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: article.title,
  description: article.searchDescription,
  url: site.url + article.address,
  dateModified: article.updated,
  inLanguage: 'en',
  author: { '@type': 'Person', '@id': `${site.url}/#person`, name: about.name, url: `${site.url}/` },
});

const videosData = ({ site, about }: SiteContent, story: SiteContent['journey']) => ({
  '@context': 'https://schema.org',
  '@graph': story.sections
    .flatMap(section => section.videos ?? [])
    .map(video => {
      const [seconds, minutes, hours = 0] = video.length.split(':').map(Number).reverse();
      return {
        '@type': 'VideoObject',
        name: video.title,
        description: plain([video.text, ...(video.credits ?? [])].join(' | ')),
        thumbnailUrl: `${site.url}/media/youtube/${video.youtube}.webp`,
        uploadDate: `${video.uploaded}T00:00:00Z`,
        duration: `PT${hours}H${minutes}M${seconds}S`,
        embedUrl: `https://www.youtube.com/embed/${video.youtube}`,
        contributor: { '@type': 'Person', '@id': `${site.url}/#person`, name: about.name },
      };
    }),
});

/** Removes the **bold** and [label](link) markup. */
const plain = (value: string) => value.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

const dataTag = (data: object) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** The <head> tags that search engines, AI assistants and link previews read. */
export const headFor = (content: SiteContent, page: SitePage) => {
  const { site, about } = content;
  const url = site.url + page.address;
  const title = escapeHtml(page.searchTitle);
  const description = escapeHtml(page.searchDescription);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    page.draft && '<meta name="robots" content="noindex" />',
    `<meta property="og:type" content="${page.address === '/' ? 'profile' : page.article ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(about.name)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site.url}${page.shareImage ?? '/share.jpg'}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    !page.draft && `<link rel="alternate" type="text/markdown" href="${site.url}${textAddress(page)}" />`,
    page.address === '/' && dataTag(personData(content, page)),
    page.tab === 'consult' && !page.article && dataTag(servicesData(content)),
    (page.tab === 'journey' || page.tab === 'peacedrop') && !page.article && dataTag(videosData(content, content[page.tab])),
    page.article && dataTag(articleData(content, page.article)),
  ];
  return tags.filter(Boolean).join('\n    ');
};

export const sitemapFor = (content: SiteContent) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagesOf(content)
  .filter(page => !page.draft)
  .map(page => `  <url><loc>${content.site.url}${page.address}</loc>${page.article ? `<lastmod>${page.article.updated}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`;

// Everyone may read everything: search engines, AI assistants and AI training.
export const robotsFor = ({ site }: SiteContent) => `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
