// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { blogDataFor, blogTextsFor, forMachines, listed, loadPosts, partsOf, type Post, redirectsFor, relatedTo, rssFor, tagsOf, renderPost, translationFor } from '../content/blog';
import { parseContent } from '../content/schema';
import { blogHeadFor, sitemapFor } from '../content/seo';
import { blogPagesOf } from '../src/blog/render';

const content = parseContent(readFileSync('content/site.yaml', 'utf8'));
const posts = loadPosts(content);
const pages = blogPagesOf(posts);
const draft = (markdown: string) => ({ ...posts[0], markdown }) as Post;

describe('the blog', () => {
  test('keeps every old post at its WordPress address', () => {
    expect(posts.length).toBeGreaterThanOrEqual(257);
    expect(posts.map(post => post.address)).toContain('/2011/11/22/sahibini-arayan-mektuplar/');
    for (const post of posts) expect(post.address).toMatch(/^\/\d{4}\/\d{2}\/\d{2}\/[a-z0-9-]+\/$/);
  });

  test('every row of the archive shows a date, and only the year where the day is not certain', () => {
    const html = pages.find(page => page.address === content.blog.archiveAddress)!.html();
    const rows = [...html.matchAll(/<li data-post[^>]*>(<time[^>]*>([^<]+)<\/time>)?/g)].map(match => match[2]);
    expect(rows).toHaveLength(listed(posts).length);
    for (const date of rows) expect(date).toMatch(/^((\d{2}\.)?\d{2}\.)?\d{4}$/);
  });

  test('pictures alone in a paragraph become a figure or a gallery', () => {
    const one = renderPost(draft('![A cat](/a.jpg "My cat")'), 'Watch').html;
    expect(one).toContain('<figure><a href="/a.jpg"');
    expect(one).toContain('<figcaption>My cat</figcaption>');
    const many = renderPost(draft('![One](/a.jpg)\n![Two](/b.jpg)'), 'Watch').html;
    expect(many).toContain('<div class="post-gallery">');
    expect(many.match(/<img /g)).toHaveLength(2);
    expect(renderPost(draft('![](/a.jpg)Text beside it'), 'Watch').html).toMatch(/^<p><img /);
  });

  test('links inside the blog lead to pages that exist', () => {
    const known = new Set([...pages.map(page => page.address), ...content.menu.map(page => page.address), ...content.articles.map(page => page.address)]);
    const broken = pages.flatMap(page =>
      [...page.html().matchAll(/<a [^>]*href="(\/[^"#?]*)/g)]
        .map(match => match[1])
        .filter(link => !known.has(link) && !existsSync(`public${decodeURI(link)}`))
        .map(link => `${page.address} -> ${link}`),
    );
    expect(broken).toEqual([]);
  });

  test('a series runs in order, also when parts share a day', () => {
    const parts = partsOf(posts, 'gelecekten-haberler');
    expect(parts.map(post => post.title.at(-1))).toEqual(['1', '2', '3', '4', '5', '6']);
    const second = pages.find(page => page.address === parts[1].address)!.html();
    const neighbours = second.slice(second.lastIndexOf('<nav aria-label="Dizi: Diğer'));
    expect(neighbours).toContain(parts[0].address);
    expect(neighbours).toContain(parts[2].address);
    expect(neighbours).not.toContain(parts[3].address);
    for (const { id } of content.blog.series) expect(partsOf(posts, id).length).toBeGreaterThan(1);
  });

  test('posts of the same day have a time, so their order is certain', () => {
    for (const { date } of posts) {
      const sameDay = posts.filter(post => post.date === date);
      if (sameDay.length > 1) expect(new Set(sameDay.map(post => post.time)).size).toBe(sameDay.length);
    }
  });

  test('every tag leads to its list, or to its only post', () => {
    const map = redirectsFor(content, posts);
    for (const tag of tagsOf(posts)) {
      if (tag.posts.length > 1) expect(pages.some(page => page.address === `/tag/${tag.id}/`)).toBe(true);
      else expect(map).toContain(`"tag/${tag.id}" "${tag.posts[0].address}";`);
    }
  });

  test('texts by other writers are not presented as mine', () => {
    const shared = pages.filter(page => page.post?.categories.includes('tapinak'));
    expect(shared.length).toBeGreaterThan(0);
    for (const page of shared) {
      expect(page.html()).toContain('Paylaşan: ');
      expect(blogHeadFor(content, page)).not.toContain('"author"');
    }
  });

  test('drafts stay out of the normal build, and unlisted posts out of every list', () => {
    expect(posts.some(post => post.draft)).toBe(false);
    const hidden = posts.filter(post => post.unlisted);
    expect(hidden.length).toBeGreaterThan(0);
    const lists = pages.filter(page => !page.post).map(page => page.html()).join('') + sitemapFor(content, pages) + rssFor(content, posts) + JSON.stringify(blogTextsFor(content, posts));
    for (const post of hidden) {
      expect(lists).not.toContain(post.address);
      expect(blogHeadFor(content, pages.find(page => page.post === post)!)).toContain('noindex');
    }
  });

  test('personal posts are for readers: in the lists, but not for search engines, feeds or agents', () => {
    const personal = posts.filter(post => post.readersOnly);
    expect(personal).toHaveLength(4);
    const lists = pages.filter(page => !page.post).map(page => page.html()).join('');
    const machines = sitemapFor(content, pages) + rssFor(content, posts) + JSON.stringify(blogTextsFor(content, posts));
    for (const post of personal) {
      expect(lists).toContain(post.address);
      expect(machines).not.toContain(post.address.slice(0, -1));
      const head = blogHeadFor(content, pages.find(page => page.post === post)!);
      expect(head).toContain('noindex');
      expect(head).not.toContain('text/markdown');
    }
  });

  test('a post with three headings or more has an index that matches them', () => {
    for (const post of posts) {
      const { headings } = renderPost(post, 'Watch');
      const html = pages.find(page => page.post === post)!.html();
      expect(html.includes('id="index_bar"')).toBe(headings.length >= 3);
      expect(new Set(headings.map(heading => heading.id)).size).toBe(headings.length);
      if (headings.length >= 3) for (const { id } of headings) expect(html).toContain(` id="${id}"`);
    }
  });

  test('the data file holds only public posts, and says what may be shared', () => {
    const data = JSON.parse(blogDataFor(content, posts));
    const byName = new Map(data.posts.map((post: { name: string }) => [post.name, post]));
    expect(data.version).toBe(1);
    expect(data.posts).toHaveLength(forMachines(posts).length);
    for (const post of posts) {
      if (post.readersOnly || post.unlisted) expect(byName.has(post.name)).toBe(false);
      else expect(byName.get(post.name)).toMatchObject({ url: content.site.url + post.address, categories: post.categories, shareable: !['library', 'portfolio'].includes(post.section) });
    }
  });

  test('sells no link to a gambling, faucet, referral or ad address', () => {
    const text = posts.map(post => post.markdown + post.comments.map(comment => comment.text).join(' ')).join(' ');
    expect(text.match(/https?:\/\/\S*(adf\.ly|linkvertise|faucet|adbtc|globalhive|btcmaker|fieldbitcoins|betagoogle|casino|\/referral\/|[?&]ref=)\S*/gi) ?? []).toEqual([]);
  });

  test('related posts never mix literature, the library or the portfolio with other sections', () => {
    for (const post of listed(posts)) {
      const related = relatedTo(posts, post);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related).not.toContain(post);
      if (['literature', 'library', 'portfolio'].includes(post.section)) for (const other of related) expect(other.section).toBe(post.section);
    }
  });

  test('a post and its translation point at each other', () => {
    const all = posts;
    const translated = all.filter(post => post.translationOf);
    expect(translated.length).toBeGreaterThan(0);
    for (const post of translated) {
      const original = translationFor(all, post)!;
      expect(original.lang).not.toBe(post.lang);
      expect(translationFor(all, original)).toBe(post);
    }
  });

  test('yearly posts show when they were really written', () => {
    const years = partsOf(posts, 'yillik');
    expect(years.map(post => post.title.match(/\((\d{4})\)/)?.[1])).toEqual(['2012', '2013', '2014', '2016']);
    expect(pages.find(page => page.post === years[0])!.html()).toContain('Ocak 2013');
  });

  test('shows raw HTML as text and drops unsafe links', () => {
    const html = renderPost(draft('<script>alert(1)</script>\n\nA [bad](javascript:alert) and a [good](https://example.com) link'), 'Watch').html;
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('href="https://example.com"');
  });

  test('turns a video address into a button and starts headings at level 2', () => {
    const html = renderPost(draft('#### First\n\nhttps://www.youtube.com/watch?v=abcdefghijk\n\n##### Second'), 'Watch').html;
    expect(html).toContain('<h2 id="first">First</h2>');
    expect(html).toContain('<h3 id="second">Second</h3>');
    expect(html).toContain('Watch (YouTube)');
  });

  test('publishes no email address of a commenter', () => {
    const comments = posts.flatMap(post => post.comments).map(comment => `${comment.name} ${comment.text}`);
    expect(comments.length).toBeGreaterThan(200);
    expect(comments.filter(comment => /[\w.+-]+@[\w-]+\.\w+/.test(comment))).toEqual([]);
  });

  test('old names lead to the post, and never replace the name of another post', () => {
    const map = redirectsFor(content, posts);
    for (const post of posts) expect(map).toContain(`"${post.name}" "${post.address}";`);
    const names = [...map.matchAll(/^"([^"]+)"/gm)].map(match => match[1]);
    expect(new Set(names).size).toBe(names.length);
  });

  test('every public post can be shared, with its address and title, and personal posts cannot', () => {
    const post = { ...posts[0], title: 'Art & "code"?', readersOnly: undefined, unlisted: undefined };
    const html = (shown: Post) => blogPagesOf([shown]).find(({ address }) => address === shown.address)!.html();
    const links = [...html(post).matchAll(/<li><a href="([^"]+)" class="text-link"[^>]*rel="noopener">/g)].map(match => match[1].replace(/&amp;/g, '&')).slice(0, content.blog.shareTo.length);
    expect(links).toHaveLength(content.blog.shareTo.length);
    for (const link of links) {
      expect(link).toContain(encodeURIComponent(content.site.url + post.address));
      expect(link).not.toMatch(/[{}"\s]/);
    }
    expect(new URL(links.find(link => link.startsWith('https://x.com'))!).searchParams.get('text')).toBe(post.title);
    expect(html({ ...post, readersOnly: true })).not.toContain('data-share');
  });

  test('a research paper shows its DOI, its citation and the data that Google Scholar reads', () => {
    const post = {
      ...posts[0],
      title: 'A test paper',
      date: '2017-04-01',
      written: undefined,
      paper: { kind: 'article' as const, in: 'A Journal', volume: 2, issue: 3, pages: '57-69', issn: '2147-9879', doi: '10.5281/zenodo.1234567' },
    };
    const page = blogPagesOf([post]).find(({ address }) => address === post.address)!;
    const html = page.html();
    expect(html).toContain('href="https://doi.org/10.5281/zenodo.1234567"');
    expect(html).toContain('Parlan, B. (2017). A test paper. A Journal, 2(3), 57–69.');
    const head = blogHeadFor(content, page);
    expect(head).toContain('<meta name="citation_doi" content="10.5281/zenodo.1234567" />');
    expect(head).toContain('<meta name="citation_journal_title" content="A Journal" />');
    expect(head).toContain('"@type":"ScholarlyArticle"');
    expect(blogHeadFor(content, blogPagesOf(posts).find(({ post }) => post && !post.paper)!)).not.toContain('citation_');
  });

  test('sitemap, feed and text files cover the blog', () => {
    const sitemap = sitemapFor(content, pages);
    for (const post of forMachines(posts)) expect(sitemap).toContain(`${content.site.url}${post.address}</loc>`);
    expect(sitemap).not.toContain('/404');
    expect(rssFor(content, posts).match(/<item>/g)).toHaveLength(20);
    // The three homes, the sections and the listed posts.
    expect(Object.keys(blogTextsFor(content, posts))).toHaveLength(forMachines(posts).length + 3 + content.blog.sections.length);
  });
});
