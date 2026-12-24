import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { CONTENT } from '../../data';
import type { Article } from '../../pages';
import { AsciiScene } from './AsciiArt';
import { LinkButtons } from './LinkButtons';
import { RichText } from './RichText';
import { ThemeAccent } from './Types';

interface ArticlePageProps {
  article: Article;
  accent: ThemeAccent;
  moving: boolean;
}

/** A long page about one subject, from "articles" in content/site.yaml. */
export const ArticlePage: React.FC<ArticlePageProps> = ({ article, accent, moving }) => {
  const parent = CONTENT.menu.find(item => item.tab === article.tab)!;

  return (
    <article className="space-y-8">
      <a href={parent.address} className="inline-flex items-center gap-2 text-sm hover:underline underline-offset-4" style={{ color: accent.accent }}>
        <ArrowLeft className="w-4 h-4" /> {parent.label}
      </a>
      <header className="flex items-center justify-between gap-8 border-b border-neutral-800 pb-6">
        <div className="space-y-4 max-w-[75ch]">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight break-words">{article.title}</h1>
          <p className="text-base text-white"><RichText text={article.summary} /></p>
          <p className="text-xs text-neutral-400">{CONTENT.about.name} | <time dateTime={article.updated}>{article.updated}</time></p>
        </div>
        <AsciiScene scene="cube" color={accent.accent} moving={moving} />
      </header>
      {article.sections.map(section => (
        <section key={section.title} className="space-y-4 max-w-[75ch]">
          <h2 className="text-xl font-bold text-white">{section.title}</h2>
          {section.text && <p className="text-base text-neutral-200 whitespace-pre-line"><RichText text={section.text} /></p>}
          {section.list && (
            <ul className="space-y-3 list-disc pl-6 marker:text-neutral-500">
              {section.list.map(item => <li key={item} className="text-base text-neutral-200"><RichText text={item} /></li>)}
            </ul>
          )}
          {section.code && (
            <pre tabIndex={0} aria-label={section.title} className="overflow-x-auto border border-neutral-800 bg-neutral-950 p-4 text-sm text-neutral-200"><code>{section.code}</code></pre>
          )}
        </section>
      ))}
      {article.links && <LinkButtons links={article.links} subject={article.title} />}
    </article>
  );
};
