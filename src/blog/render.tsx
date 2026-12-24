import { renderToStaticMarkup } from 'react-dom/server';
import { listed, partsOf, postsIn, type Post, tagAddress, renderPost, tagsOf, translationFor } from '../../content/blog';
import { CONTENT } from '../data';
import { ArchivePage, categoryAddress, GroupPage, HomePage, NotFoundPage, PostPage, sectionAddress, sectionOf, seriesAddress, TurkishHomePage } from './BlogPages';

export interface BlogPage {
  address: string;
  lang: Post['lang'];
  title: string;
  description: string;
  html: () => string;
  post?: Post;
  /** The "not found" page. */
  hidden?: boolean;
  /** Open to visitors, but too small to be useful in search results. */
  noindex?: boolean;
  /** The text is by another writer. */
  quoted?: boolean;
  /** Only the year of the date is certain. */
  yearOnly?: boolean;
  /** The same page in the other language. */
  translation?: { lang: Post['lang']; address: string };
}

const POSTS_FOR_SEARCH = 5;

/** Every blog page: the list, the categories, series and tags, the posts and the "not found" page. */
export const blogPagesOf = (posts: Post[]): BlogPage[] => {
  const { blog, about } = CONTENT;
  const tags = tagsOf(posts);
  const tagById = new Map(tags.map(tag => [tag.id, tag]));
  const shown = listed(posts);
  const groupPage = (address: string, name: string, group: Post[], description?: string): BlogPage => ({
    address,
    lang: 'tr',
    title: `${name} | ${about.name}`,
    description: description ?? blog.labels.tr.categoryDescription.replace('{name}', name),
    noindex: group.every(post => post.readersOnly),
    html: () => renderToStaticMarkup(<GroupPage group={{ name, description, posts: group }} />),
  });
  return [
    { address: blog.address, lang: 'en', title: blog.searchTitle, description: blog.searchDescription, html: () => renderToStaticMarkup(<HomePage posts={posts} />), translation: { lang: 'tr', address: blog.turkish.address } },
    { address: blog.turkish.address, lang: 'tr', title: blog.turkish.searchTitle, description: blog.turkish.searchDescription, html: () => renderToStaticMarkup(<TurkishHomePage posts={posts} />), translation: { lang: 'en', address: blog.address } },
    { address: blog.archiveAddress, lang: 'tr', title: `${blog.labels.tr.archive} | ${about.name}`, description: blog.turkish.searchDescription, html: () => renderToStaticMarkup(<ArchivePage posts={posts} />) },
    ...blog.sections.map(({ id, name, description }) => groupPage(sectionAddress(id), name, shown.filter(post => post.section === id), description)),
    ...blog.categories
      .filter(category => postsIn(shown, category.id).length > 0)
      .map(({ id, name, description }) => groupPage(categoryAddress(id), name, postsIn(shown, id), description)),
    ...blog.series.map(({ id, name, description }) => groupPage(seriesAddress(id), name, partsOf(posts, id).reverse(), description)),
    ...tags
      .filter(tag => tag.posts.length > 1)
      .map(tag => ({ ...groupPage(tagAddress(tag.id), tag.name, tag.posts), noindex: tag.posts.filter(post => !post.readersOnly).length < POSTS_FOR_SEARCH })),
    ...posts.map((post): BlogPage => ({
      address: post.address,
      lang: post.lang,
      title: `${post.title} | ${about.name}`,
      description: post.description,
      post,
      quoted: sectionOf(post).quoted,
      yearOnly: sectionOf(post).yearOnly,
      noindex: post.unlisted || post.draft || post.readersOnly,
      translation: translationFor(posts, post),
      html: () => renderToStaticMarkup(<PostPage post={post} {...renderPost(post, blog.labels[post.lang].watch)} posts={posts} tags={tagById} />),
    })),
    { address: '/404', lang: 'en', title: blog.notFound.title, description: blog.notFound.text, hidden: true, html: () => renderToStaticMarkup(<NotFoundPage />) },
  ];
};
