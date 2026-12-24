import type { SiteContent } from '../content/schema';

export type Article = SiteContent['articles'][number];

export interface SitePage {
  address: string;
  /** The menu page it is, or for an article the menu page it belongs to. */
  tab: SiteContent['menu'][number]['tab'];
  label: string;
  searchTitle: string;
  searchDescription: string;
  shareImage?: string;
  draft?: boolean;
  article?: Article;
}

/** Every page of the site: the menu, then the articles. */
export const pagesOf = ({ menu, articles }: Pick<SiteContent, 'menu' | 'articles'>): SitePage[] => [
  ...(menu as SitePage[]),
  ...articles.map(article => ({ ...article, label: `~${article.address}`, article }) as SitePage),
];
