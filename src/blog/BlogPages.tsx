import React from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Moon, Play, Share2 } from 'lucide-react';
import { citationFor, type Heading, listed, partsOf, type Post, postsIn, relatedTo, shownDate, type Tag, tagAddress, tagName, tagsOf, translationFor } from '../../content/blog';
import { doiLink } from '../../content/schema';
import { ConsentBox } from '../components/terminal/ConsentBanner';
import { DEFAULT_COMFORT } from '../comfort';
import { Footer } from '../components/terminal/Footer';
import { Header } from '../components/terminal/Header';
import { HEX_FIELD_CLASS } from '../components/terminal/hexField';
import { LeftSidebar } from '../components/terminal/panels/LeftSidebar';
import { RichText } from '../components/terminal/RichText';
import { getAccentForTab, getTabIcon } from '../components/terminal/ThemeUtils';
import { CONTENT } from '../data';
import { hasTracking } from '../tracking';

// Blog pages are finished at build time and need no React in the browser.
// The little they do there (text size, search, tracking choice) is in client.ts.

const { blog, site, about, privacy } = CONTENT;
const accent = getAccentForTab('blog');
const email = privacy.contact.find(entry => entry.url?.startsWith('mailto:'))?.url;

export const categoryAddress = (id: string) => `/category/${id}/`;
export const seriesAddress = (id: string) => `/series/${id}/`;
export const sectionAddress = (id: string) => `/blog/${id}/`;
export const sectionOf = (post: Post) => blog.sections.find(section => section.id === post.section)!;
const plainLink = 'underline decoration-dotted underline-offset-4 hover:decoration-solid';
/** "15 January 2013", or "January 2013" when the day is not known. */
const longDate = (date: string, lang: Post['lang']) =>
  new Date(`${date.length === 7 ? `${date}-15` : date}T12:00:00Z`).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { ...(date.length > 7 && { day: 'numeric' }), month: 'long', year: 'numeric', timeZone: 'UTC' });
const PostDate: React.FC<{ post: Post }> = ({ post }) => (sectionOf(post).yearOnly ? <time dateTime={post.date.slice(0, 4)}>{post.date.slice(0, 4)}</time> : <time dateTime={shownDate(post)}>{longDate(shownDate(post), post.lang)}</time>);
/** "28.06.2021" for lists, or as much of it as is known: "01.2013", "2011". */
const listDate = (post: Post) => (sectionOf(post).yearOnly ? shownDate(post).slice(0, 4) : shownDate(post).split('-').reverse().join('.'));

const Newsletter: React.FC<{ lang: Post['lang'] }> = ({ lang }) => {
  const text = blog.labels[lang];
  return (
    <section className="border border-neutral-700 bg-neutral-950 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-8" lang={lang}>
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-white">{text.newsletterTitle}</h2>
        <p className="text-sm text-neutral-300">{text.newsletterText}</p>
      </div>
      <a href={about.newsletter.signupUrl} className="accent-button shrink-0 lg:self-center">{text.newsletterButton}</a>
    </section>
  );
};

const BackLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} className="inline-flex items-center gap-2 text-sm hover:underline underline-offset-4" style={{ color: accent.accent }}><ArrowLeft className="w-4 h-4" /> {children}</a>
);

/** The same frame as TerminalDashboard. On phones the whole page scrolls, on desktop only the content. */
const Shell: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div
    id="grand_terminal_screen"
    className="relative w-full min-h-svh lg:h-dvh flex flex-col items-stretch justify-start text-neutral-200 bg-black font-mono app-frame isolate"
    style={{ '--accent': accent.primary, '--accent-text': accent.accent, '--on-accent': accent.on } as React.CSSProperties}
  >
    <canvas id="background" aria-hidden="true" className={HEX_FIELD_CLASS} style={{ color: accent.accent }} />
    <Header activeAccent={accent} pageLabel={label} typewriterText={site.headerWords[0]} comfort={DEFAULT_COMFORT} setComfort={() => {}} />
    <template id="play_icon"><Play className="w-5 h-5" /></template>
    <template id="moon_icon"><Moon className="w-5 h-5" /></template>
    <div className="flex-1 flex flex-col lg:flex-row items-stretch justify-start lg:min-h-0">
      <LeftSidebar activeTab="blog" hoveredTab={null} setHoveredTab={() => {}} />
      <main className="relative flex-1 lg:overflow-y-auto p-4 sm:p-6 lg:pt-2 2xl:px-10 scrollbar-thin min-w-0">{children}</main>
    </div>
    <div className="bottom-bar">
      {hasTracking && <div id="consent" hidden><ConsentBox accentColor={accent.primary} /></div>}
      <Footer activeAccent={accent} hoveredBottomLink={null} setHoveredBottomLink={() => {}} />
    </div>
    <div aria-hidden="true" className="phone-frame" />
  </div>
);

const CategoryLinks: React.FC<{ ids: string[] }> = ({ ids }) => (
  <>
    {ids.map((id, i) => (
      <React.Fragment key={id}>
        {i > 0 && ', '}
        <a href={categoryAddress(id)} className="underline decoration-dotted underline-offset-4 hover:decoration-solid">{blog.categories.find(category => category.id === id)!.name}</a>
      </React.Fragment>
    ))}
  </>
);

interface Group {
  name: string;
  description?: string;
  posts: Post[];
}

const PostList: React.FC<{ posts: Post[] }> = ({ posts }) => (
  <ul className="space-y-4 sm:space-y-2">
    {posts.map(post => (
      <li key={post.name} data-post lang={post.lang} className="flex flex-col sm:flex-row sm:gap-5">
        <time dateTime={sectionOf(post).yearOnly ? listDate(post) : shownDate(post)} className="text-xs text-neutral-400 shrink-0 sm:pt-1 sm:w-[11ch] tabular-nums">{listDate(post)}</time>
        <a href={post.address} className="text-base text-neutral-100 hover:underline underline-offset-4 break-words">{post.title}</a>
      </li>
    ))}
  </ul>
);

const ByYear: React.FC<{ posts: Post[] }> = ({ posts }) => (
  <>
    {[...new Set<string>(posts.map(post => shownDate(post).slice(0, 4)))].map(year => (
      <section key={year} className="space-y-3" data-year>
        <h2 className="text-xl font-bold text-white">{year}</h2>
        <PostList posts={posts.filter(post => shownDate(post).startsWith(year))} />
      </section>
    ))}
  </>
);

const Heading: React.FC<{ title: string; language?: React.ReactNode; children?: React.ReactNode }> = ({ title, language, children }) => (
  <header className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b py-4 border-neutral-800">
      <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-3 min-w-0">
        {getTabIcon('blog', 'w-7 h-7 shrink-0', { color: accent.primary })}
        <span className="min-w-0 break-words">{title}</span>
      </h1>
      {language}
    </div>
    {children && <div className="text-base max-w-[75ch]">{children}</div>}
  </header>
);

/** The posts of one section, category, tag or series, by year. */
export const GroupPage: React.FC<{ group: Group }> = ({ group }) => (
  <Shell label={blog.label}>
    <div className="space-y-8" lang="tr">
      <BackLink href={blog.turkish.address}>{blog.labels.tr.allPosts}</BackLink>
      <Heading title={group.name}>{group.description}</Heading>
      <ByYear posts={group.posts} />
    </div>
  </Shell>
);

/** The way to the other language, at the top of both blog homes. */
const LanguageButton: React.FC<{ href: string; lang: Post['lang']; label: string; count: number }> = ({ href, lang, label, count }) => (
  <a href={href} lang={lang} hrefLang={lang} className="language-button">
    <span className="language-code" aria-hidden="true">{lang.toUpperCase()}</span>
    <span>{label} <span className="font-normal">({count})</span></span>
    <ArrowRight className="w-6 h-6 shrink-0" />
  </a>
);

const SectionCards: React.FC<{ posts: Post[]; lang: Post['lang'] }> = ({ posts, lang }) => (
  <ul className="grid sm:grid-cols-2 gap-4">
    {blog.sections.map(section => (
      <li key={section.id} className="frame border border-neutral-700">
        <a href={sectionAddress(section.id)} className="block h-full p-4 space-y-2 group">
          <span className="block text-lg font-bold group-hover:underline underline-offset-4" style={{ color: accent.accent }}>{lang === 'tr' ? section.name : section.nameEn} <span className="text-sm font-normal text-neutral-400">{posts.filter(post => post.section === section.id).length}</span></span>
          <span className="block text-sm text-neutral-300">{lang === 'tr' ? section.description : section.descriptionEn}</span>
        </a>
      </li>
    ))}
  </ul>
);

/** /blog, in English: the English posts, then the doors to the Turkish archive. */
export const HomePage: React.FC<{ posts: Post[] }> = ({ posts }) => {
  const text = blog.labels.en;
  const shown = listed(posts);
  return (
    <Shell label={blog.label}>
      <div className="space-y-10">
        <Heading title={blog.label} language={<LanguageButton href={blog.turkish.address} lang="tr" label={blog.turkish.button} count={shown.filter(post => post.lang === 'tr').length} />}><RichText text={blog.intro} /></Heading>
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">{text.inEnglish}</h2>
          <PostListWithYears posts={shown.filter(post => post.lang === 'en' && post.section !== 'portfolio')} />
        </section>
        <Newsletter lang="en" />
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">{text.turkishArchive}</h2>
          <SectionCards posts={shown} lang="en" />
        </section>
      </div>
    </Shell>
  );
};

/** A short list where every line shows its year. */
const PostListWithYears: React.FC<{ posts: Post[] }> = ({ posts }) => (
  <ul className="space-y-3">
    {posts.map(post => (
      <li key={post.name} lang={post.lang} className="flex flex-col sm:flex-row sm:gap-5">
        <time dateTime={shownDate(post)} className="text-xs text-neutral-400 shrink-0 sm:pt-1">{shownDate(post).slice(0, 4)}</time>
        <span className="space-y-1">
          <a href={post.address} className="block text-base text-neutral-100 hover:underline underline-offset-4 break-words">{post.title}</a>
          <span className="block text-sm text-neutral-400">{post.description}</span>
        </span>
      </li>
    ))}
  </ul>
);

/** /blog/turkce/: the Turkish home of the blog. */
export const TurkishHomePage: React.FC<{ posts: Post[] }> = ({ posts }) => {
  const text = blog.labels.tr;
  const shown = listed(posts);
  const tags = tagsOf(posts).filter(tag => tag.posts.length > 1);
  const latest = shown.filter(post => post.lang === 'tr' && !sectionOf(post).yearOnly).slice(0, 8);
  return (
    <Shell label={blog.label}>
      <div className="space-y-10" lang="tr">
        <Heading title={blog.turkish.label} language={<LanguageButton href={blog.address} lang="en" label={blog.labels.en.button} count={shown.filter(post => post.lang === 'en').length} />}><RichText text={blog.turkish.intro} /></Heading>
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">{text.sections}</h2>
          <SectionCards posts={shown} lang="tr" />
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">{text.series}</h2>
          <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {blog.series.map(({ id, name }) => <a key={id} href={seriesAddress(id)} className={plainLink} style={{ color: accent.accent }}>{name} <span className="text-neutral-400">{partsOf(posts, id).length}</span></a>)}
          </p>
        </section>
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">{text.latest}</h2>
          <PostListWithYears posts={latest} />
          <p><a href={blog.archiveAddress} className="accent-button">{text.archive} ({shown.length}) <ArrowRight className="w-4 h-4" /></a></p>
        </section>
        <Newsletter lang="tr" />
        <details className="text-sm">
          <summary className="cursor-pointer font-bold text-white">{text.allTags} ({tags.length})</summary>
          <p className="flex flex-wrap gap-x-5 gap-y-2 pt-3">
            {tags.map(tag => <a key={tag.id} href={tagAddress(tag.id)} className={plainLink} style={{ color: accent.accent }}>{tag.name} <span className="text-neutral-400">{tag.posts.length}</span></a>)}
          </p>
        </details>
      </div>
    </Shell>
  );
};

/** /blog/arsiv/: every post in both languages, with search. */
export const ArchivePage: React.FC<{ posts: Post[] }> = ({ posts }) => {
  const text = blog.labels.tr;
  const shown = listed(posts);
  return (
    <Shell label={blog.label}>
      <div className="space-y-8" lang="tr">
        <BackLink href={blog.turkish.address}>{blog.turkish.label}</BackLink>
        <Heading title={text.archive} />
        <nav aria-label={text.categories} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {blog.categories.map(({ id, name }) => {
            const count = postsIn(shown, id).length;
            return count > 0 && <a key={id} href={categoryAddress(id)} className={plainLink} style={{ color: accent.accent }}>{name} <span className="text-neutral-400">{count}</span></a>;
          })}
        </nav>
        <label className="block max-w-[40ch]" id="post_search" hidden>
          <span className="sr-only">{text.search}</span>
          <input type="search" placeholder={text.search} className="w-full bg-black border border-neutral-600 px-4 py-2 text-sm text-white placeholder:text-neutral-400 focus:outline-2 focus:outline-white" />
        </label>
        <ByYear posts={shown} />
        <p id="no_results" hidden className="text-base">{text.noResults}</p>
      </div>
    </Shell>
  );
};

/** The parts of a series, with the one being read. */
const SeriesBox: React.FC<{ post: Post; parts: Post[] }> = ({ post, parts }) => {
  const text = blog.labels[post.lang];
  const series = blog.series.find(({ id }) => id === post.series)!;
  return (
    <nav aria-label={`${text.series}: ${series.name}`} className="border border-neutral-700 p-4 space-y-3 text-sm">
      <p><span className="text-neutral-400">{text.series}:</span> <a href={seriesAddress(series.id)} className={`${plainLink} font-bold`} style={{ color: accent.accent }}>{series.name}</a> <span className="text-neutral-400">({text.part.replace('{part}', String(parts.indexOf(post) + 1)).replace('{parts}', String(parts.length))})</span></p>
      <ol className="list-decimal pl-8 space-y-1 marker:text-neutral-400">
        {parts.map(part => <li key={part.name}>{part === post ? <span aria-current="page" className="font-bold text-white">{part.title}</span> : <a href={part.address} className="hover:underline underline-offset-4">{part.title}</a>}</li>)}
      </ol>
    </nav>
  );
};

const HEADINGS_FOR_INDEX = 3;

const IndexLinks: React.FC<{ headings: Heading[] }> = ({ headings }) => (
  <ol className="space-y-1">
    {headings.map(({ id, text, level }) => <li key={id} className={level > 2 ? 'pl-4' : ''}><a href={`#${id}`} data-index={id} className="index-link">{text}</a></li>)}
  </ol>
);

/** Phones and laptops: a slim bar that stays on top, says where the reader is, and opens the list. */
const IndexBar: React.FC<{ headings: Heading[]; label: string }> = ({ headings, label }) => (
  <details id="index_bar" className="index-bar sticky z-10 -mx-4 sm:mx-0 border-y sm:border border-neutral-700 bg-neutral-950 text-sm min-[1400px]:hidden">
    <summary className="flex items-center gap-3 px-4 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
      <span data-index-place className="shrink-0 font-bold" style={{ color: accent.accent }}>{headings.length}</span>
      <span data-index-current className="min-w-0 flex-1 truncate font-bold text-white">{label}</span>
      <ChevronDown className="w-5 h-5 shrink-0" style={{ color: accent.accent }} />
    </summary>
    <nav aria-label={label} className="max-h-[60dvh] overflow-y-auto border-t border-neutral-800 px-4 py-3"><IndexLinks headings={headings} /></nav>
  </details>
);

/**
 * Plain links in a list that opens without JavaScript. client.ts adds "Copy link", and the phone's own share menu.
 * Personal and hidden posts have no share button. The quiet one sits under the title, the other at the end of the text.
 */
const ShareMenu: React.FC<{ post: Post; quiet?: boolean }> = ({ post, quiet }) => {
  const text = blog.labels[post.lang];
  const values: Record<string, string> = { url: site.url + post.address, title: post.title, description: post.description };
  return (
    <details data-share data-url={values.url} data-title={post.title} data-copied={text.copied} className="open:basis-full">
      <summary className={`${quiet ? 'text-link inline-flex items-center gap-2 text-sm cursor-pointer' : 'accent-button'} list-none [&::-webkit-details-marker]:hidden`}><Share2 className="w-4 h-4" aria-hidden />{text.share}</summary>
      <ul className="flex flex-wrap gap-x-5 gap-y-3 mt-3 border border-neutral-800 bg-neutral-950 p-4 text-sm">
        <li data-copy-link hidden><button type="button" className="text-link cursor-pointer font-bold" aria-live="polite">{text.copyLink}</button></li>
        {blog.shareTo.map(({ name, link }) => (
          <li key={name}><a href={link.replace(/\{(\w+)\}/g, (match, key: string) => (values[key] ? encodeURIComponent(values[key]) : match))} className="text-link" target={link.startsWith('mailto:') ? undefined : '_blank'} rel="noopener">{name}</a></li>
        ))}
      </ul>
    </details>
  );
};

/** Above a research paper: what it is, its DOI, where to read it and how to cite it. */
const PaperBox: React.FC<{ post: Post & { paper: NonNullable<Post['paper']> } }> = ({ post }) => {
  const { kind, in: source, doi, url, pdf, copies } = post.paper;
  const text = blog.paper;
  const { before, link } = citationFor(about.name, site.url, post);
  const outside = { target: '_blank', rel: 'noopener' };
  return (
    <section aria-label={text[kind]} lang="en" className="frame border border-neutral-800 bg-neutral-950 p-4 sm:p-6 space-y-3 text-sm text-neutral-200 break-words">
      <p><strong className="text-white">{text[kind]}</strong>: {source}</p>
      {doi && <p><strong className="text-white">{text.doi}</strong>: <a href={doiLink(doi)} className="text-link" {...outside}>{doiLink(doi)}</a></p>}
      <p><strong className="text-white">{text.cite}</strong>: {before} <a href={link} className="text-link">{link}</a></p>
      {copies && <p><strong className="text-white">{text.copies}</strong>: {copies.map((copy, i) => <React.Fragment key={copy.url}>{i > 0 && ', '}<a href={copy.url} className="text-link" {...outside}>{copy.label}</a></React.Fragment>)}</p>}
      {(url || pdf) && (
        <p className="flex flex-wrap gap-3 pt-1">
          {url && <a href={url} className="accent-button" {...outside}>{text.read}</a>}
          {pdf && <a href={pdf} className="accent-button" {...outside}>{text.pdf}</a>}
        </p>
      )}
    </section>
  );
};

export const PostPage: React.FC<{ post: Post; html: string; headings: Heading[]; posts: Post[]; tags: Map<string, Tag> }> = ({ post, html, headings, posts, tags }) => {
  const showsIndex = headings.length >= HEADINGS_FOR_INDEX;
  // Inside a series, the next post is the next part.
  const parts = post.series ? partsOf(posts, post.series) : undefined;
  const section = sectionOf(post);
  const line = parts ?? listed(posts).filter(other => other.section === post.section).reverse();
  const place = line.indexOf(post);
  const [older, newer] = place < 0 ? [] : [line[place - 1], line[place + 1]];
  const translation = translationFor(posts, post);
  const related = relatedTo(posts, post);
  const text = blog.labels[post.lang];
  const mayBeOutdated = post.categories.some(id => blog.agingCategories.some(aging => id === aging || id.startsWith(`${aging}/`)));
  const showsImage = post.image && !post.markdown.includes(post.image);
  const mayBeShared = !post.readersOnly && !post.unlisted;
  const reply = email && `${email}?subject=${encodeURIComponent(`${text.replySubject}: ${post.title}`)}`;

  return (
    <Shell label={blog.label}>
      <div className={showsIndex ? 'min-[1400px]:grid min-[1400px]:grid-cols-[minmax(0,75ch)_17rem] min-[1400px]:gap-10' : ''}>
      <article className="space-y-8 max-w-[75ch] min-w-0 pt-4">
        <BackLink href={post.lang === 'en' && !section.yearOnly ? blog.address : sectionAddress(section.id)}>{post.lang === 'en' ? (section.yearOnly ? section.nameEn : text.allPosts) : section.name}</BackLink>
        <header className="space-y-3 border-b border-neutral-800 pb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight break-words">{post.title}</h1>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <p className="text-xs text-neutral-400">{section.quoted && `${text.sharedBy}: `}{about.name} | <PostDate post={post} /> | <CategoryLinks ids={post.categories} /></p>
            {mayBeShared && <ShareMenu post={post} quiet />}
          </div>
          {translation && <p className="text-sm"><a href={translation.address} lang={translation.lang} className="text-link">{text.otherLanguage}</a>{post.translationOf && ` ${text.translated.replace('{year}', shownDate(translation).slice(0, 4))}`}</p>}
        </header>
        {showsIndex && <IndexBar headings={headings} label={text.index} />}
        {post.paper && <PaperBox post={{ ...post, paper: post.paper }} />}
        {section.note && <p className="text-xs text-neutral-400">{section.note[post.lang]}</p>}
        {parts && <SeriesBox post={post} parts={parts} />}
        {mayBeOutdated && <p className="text-sm text-neutral-300 border-l-2 pl-4" style={{ borderColor: accent.primary }}>{text.outdated.replace('{year}', post.date.slice(0, 4))}</p>}
        {showsImage && <img src={post.image} alt="" className="max-w-full h-auto" />}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
        {post.tags && <p className="text-xs text-neutral-400">{text.tags}: {post.tags.map((tag, i) => (
          <React.Fragment key={tag}>
            {i > 0 && ', '}
            {(tags.get(tagName(tag))?.posts.length ?? 0) > 1 ? <a href={tagAddress(tagName(tag))} className={plainLink} style={{ color: accent.accent }}>{tag}</a> : tag}
          </React.Fragment>
        ))}</p>}
        <div className="flex flex-wrap items-start gap-3">
          {mayBeShared && <ShareMenu post={post} />}
          {reply && <a href={reply} className="accent-button">{text.reply}</a>}
        </div>
        {post.comments.length > 0 && (
          <section className="space-y-4 border-t border-neutral-800 pt-6">
            <h2 className="text-xl font-bold text-white">{text.comments} ({post.comments.length})</h2>
            <ul className="space-y-5">
              {post.comments.map(comment => (
                <li key={comment.id} className={`border-l-2 border-neutral-700 pl-4 ${comment.to ? 'ml-4 sm:ml-8' : ''}`}>
                  <p className="text-xs text-neutral-400"><span className="font-bold text-neutral-200">{comment.name}</span> | <time dateTime={comment.date}>{longDate(comment.date, post.lang)}</time></p>
                  <p className="text-sm text-neutral-200 whitespace-pre-line break-words">{comment.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Newsletter lang={post.lang} />
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white">{text.related}</h2>
            <PostListWithYears posts={related} />
          </section>
        )}
        <nav aria-label={parts ? `${text.series}: ${text.morePosts}` : text.morePosts} className="grid sm:grid-cols-2 gap-6 border-t border-neutral-800 pt-6 text-sm">
          {[{ neighbour: older, label: text.previous }, { neighbour: newer, label: text.next }].map(({ neighbour, label }, i) =>
            neighbour ? (
              <a key={label} href={neighbour.address} className={`group space-y-1 ${i === 1 ? 'sm:text-right' : ''}`}>
                <span className="flex items-center gap-2 text-xs text-neutral-400" style={i === 1 ? { justifyContent: 'flex-end' } : undefined}>{i === 0 && <ArrowLeft className="w-4 h-4" />}{label}{i === 1 && <ArrowRight className="w-4 h-4" />}</span>
                <span lang={neighbour.lang} className="block group-hover:underline underline-offset-4" style={{ color: accent.accent }}>{neighbour.title}</span>
              </a>
            ) : <span key={label} className="hidden sm:block" />,
          )}
        </nav>
      </article>
      {showsIndex && (
        <aside className="hidden min-[1400px]:block">
          <nav aria-label={text.index} className="sticky top-4 max-h-[calc(100dvh-10rem)] overflow-y-auto border-l border-neutral-800 pl-4 text-xs space-y-3">
            <p className="font-bold text-white">{text.index}</p>
            <IndexLinks headings={headings} />
          </nav>
        </aside>
      )}
      </div>
    </Shell>
  );
};

export const NotFoundPage: React.FC = () => (
  <Shell label="404">
    <div className="space-y-6 max-w-[75ch] pt-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">{blog.notFound.title}</h1>
      <p className="text-base">{blog.notFound.text}</p>
      <p className="text-base" lang="tr">{blog.notFound.textTr}</p>
      <p className="flex flex-wrap gap-3"><a href="/" className="accent-button">{CONTENT.menu[0].label}</a><a href={blog.address} className="accent-button">{blog.label}</a></p>
    </div>
  </Shell>
);
