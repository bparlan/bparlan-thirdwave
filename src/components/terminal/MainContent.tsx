import React, { useEffect, useRef } from 'react';
import { ExternalLink, ArrowDown, ArrowRight, Code, Search, Check, Copy, Mail } from 'lucide-react';
import { ThemeAccent } from './Types';
import { getCategoryColor, getWalletAccent } from './ThemeUtils';
import { EventList } from './MediaCards';
import { RichText, externalLinkProps } from './RichText';
import { CONTENT } from '../../data';
import { hasTracking, resetConsent } from '../../tracking';
import { LinkButtons } from './LinkButtons';
import { AsciiScene } from './AsciiArt';
import { PageHeading } from './PageHeading';
import { StoryPage } from './StoryPage';
import { ArticlePage } from './ArticlePage';
import type { Article } from '../../pages';
import { toAnchor } from '../../anchor';

const { site, about, blog, building, consult, partners, research, links, privacy } = CONTENT;
const { newsletter } = about;
const { tracking } = CONTENT;

interface MainContentProps {
  activeTab: string;
  article?: Article;
  moving: boolean;
  anchor: string;
  activeAccent: ThemeAccent;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredLinks: typeof links.items;
  copiedSymbol: string | null;
  hoveredCopySymbol: string | null;
  setHoveredCopySymbol: (s: string | null) => void;
  copyAddressToClipboard: (address: string, symbol: string) => void;
}

const OnShow = ({ anchor, action }: { anchor: string; action: () => void }) => {
  useEffect(action, [anchor]);
  return null;
};

export const MainContent: React.FC<MainContentProps> = ({
  activeTab: tab,
  article,
  moving,
  anchor,
  activeAccent,
  searchQuery,
  setSearchQuery,
  filteredLinks,
  copiedSymbol,
  hoveredCopySymbol,
  setHoveredCopySymbol,
  copyAddressToClipboard
}) => {

  // An article takes the place of the menu page it belongs to.
  const activeTab = article ? null : tab;
  const mainRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  // Runs once the new page is on screen: go to the linked project, or back to the top.
  const showTarget = () => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView({ block: 'center' });
    else {
      mainRef.current!.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  };

  return (
    <main ref={mainRef} className="relative flex-1 lg:overflow-y-auto p-4 sm:p-6 lg:pt-2 2xl:px-10 flex flex-col justify-start scrollbar-thin min-w-0">
      <div key={article?.address ?? tab} className="page-in flex-1 flex flex-col w-full">
        <OnShow anchor={anchor} action={showTarget} />
        {article && <ArticlePage article={article} accent={activeAccent} moving={moving} />}

        {activeTab === 'bio' && (
          <div id="viewport_bio" className="flex-1 flex flex-col justify-between gap-6 lg:gap-4">
            <div className="hidden lg:flex flex-wrap items-center justify-between gap-x-4 border-b border-neutral-800 pb-3 sm:pb-0 [&>:first-child]:border-b-0">
              <PageHeading as="div" tab={tab} text={about.heading} accent={activeAccent} />
              <div className="text-xs font-bold" style={{ color: activeAccent.accent }}>{about.handleLabel} {about.handle.toUpperCase()}</div>
            </div>

            {/* Desktop: name and details beside the globe. Phones: name, globe and an arrow fill the first screen, the details follow. */}
            <div className="flex flex-col gap-6 lg:grid xl:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-8 lg:gap-y-3 2xl:[@media(min-height:1000px)]:gap-y-6">
              <div className="start-screen flex flex-col justify-between gap-2 lg:contents">
                <div className="self-end w-full">
                  <h1 className="text-[clamp(2.25rem,11.5vw,3.25rem)] leading-tight font-extrabold text-white tracking-tight">{about.name}</h1>
                  <div className="text-lg leading-tight lg:leading-[1.4] font-bold mt-1 text-white">{">"} {about.headline}</div>
                </div>
                <div className="xl:col-start-2 xl:row-start-1 xl:row-span-2 self-center"><AsciiScene scene="globe" color={activeAccent.accent} moving={moving} phone /></div>
                <button type="button" onClick={() => detailsRef.current!.scrollIntoView({ behavior: moving ? 'smooth' : 'auto' })} aria-label={site.readMore} className="scroll-hint lg:hidden self-center px-4 py-1 cursor-pointer" style={{ color: activeAccent.accent }}>
                  <ArrowDown className="w-7 h-7" />
                </button>
              </div>
              <div ref={detailsRef} className="min-w-0 space-y-3 scroll-mt-16 xl:col-start-1 xl:row-start-2 2xl:[@media(min-height:1000px)]:space-y-6">
                <p className="text-sm uppercase text-neutral-200 border border-neutral-700 px-4 py-2 bg-neutral-950">{about.highlight}</p>
                {[
                  { title: about.rolesTitle, items: about.roles },
                  { title: about.locationsTitle, items: about.locations },
                ].map(({ title, items }) => (
                  <section key={title} className="sm:flex items-baseline gap-4">
                    <h2 className="text-xs font-bold text-neutral-400 uppercase shrink-0 w-28 mb-2 sm:mb-0">{title}</h2>
                    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-white">
                      {items.map((item, i) => (
                        <li key={item}>
                          {i > 0 && <span aria-hidden="true" className="mr-3" style={{ color: activeAccent.primary }}>/</span>}
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>

            <p className="text-base lg:leading-[1.6] text-neutral-200"><RichText text={about.bio} /></p>

            {/* Attached to the bottom edge of the panel, and visible there while the rest scrolls. */}
            <section
              className="-mx-4 -mb-4 sm:-mx-6 sm:-mb-6 2xl:-mx-10 px-4 sm:px-6 2xl:px-10 py-4 lg:py-3 2xl:[@media(min-height:1000px)]:py-6 border-t-2 flex flex-col xl:flex-row xl:items-center justify-between gap-4 xl:gap-8 lg:[@media(min-height:700px)]:sticky lg:[@media(min-height:700px)]:-bottom-6"
              style={{ borderColor: activeAccent.primary, backgroundColor: `color-mix(in srgb, ${activeAccent.primary} var(--tint), var(--color-black))` }}
            >
              <div>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-3">
                  <Mail className="w-6 h-6 shrink-0" style={{ color: activeAccent.accent }} />
                  {newsletter.title}
                </h2>
                <p className="text-sm text-neutral-200 mt-1">{newsletter.text}</p>
              </div>
              <a href={newsletter.signupUrl} className="accent-button shrink-0 xl:self-center">
                {newsletter.button}
              </a>
            </section>
          </div>
        )}

        {activeTab === 'links' && (
          <div id="viewport_links" className="space-y-10">
            <PageHeading tab={tab} text={links.heading} accent={activeAccent} />
            <p className="text-base text-neutral-200 max-w-[75ch]"><RichText text={links.intro} /></p>
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300" />
              <input
                type="text"
                aria-label={links.searchPlaceholder}
                placeholder={links.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-neutral-950 text-sm rounded-none pl-11 pr-4 py-3 border border-neutral-700 focus:outline-none focus:border-white transition-colors placeholder-neutral-400 text-neutral-200"
              />
            </div>
            {filteredLinks.length === 0 && <p className="text-sm text-neutral-300">{links.noResults}</p>}
            {[...new Set<string>(filteredLinks.map(link => link.category))].map(category => (
              <section key={category} className="space-y-3">
                <h2 className="text-sm font-bold uppercase" style={{ color: getCategoryColor(category) }}>{category}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
                  {filteredLinks.filter(link => link.category === category).map(link => (
                    <a key={link.name} href={link.url} title={link.description} target="_blank" rel="noopener" className="frame p-3 sm:p-4 border border-neutral-800 bg-neutral-950 text-white text-xs sm:text-sm font-bold flex items-center gap-3 min-w-0 transition-colors duration-200 hover:bg-neutral-800 hover:border-neutral-400">
                      <span aria-hidden="true" className="w-6 h-6 shrink-0 flex items-center justify-center" style={{ color: getCategoryColor(category) }}>
                        {link.icon ? <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d={link.icon} /></svg> : link.name[0]}
                      </span>
                      <span className="min-w-0 break-words">{link.name}</span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'research' && (
          <div id="viewport_research" className="space-y-10">
            <PageHeading tab={tab} text={research.heading} accent={activeAccent} />
            <p className="text-base text-neutral-200 max-w-[75ch]"><RichText text={research.intro} /></p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {research.items.map((r, i) => (
                  <div key={i} className="frame p-6 2xl:p-8 border border-neutral-800 bg-neutral-950 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                          <h2 className="text-lg font-bold text-white leading-snug">{r.title}</h2>
                          <span className="text-xs text-neutral-400 whitespace-nowrap ml-4">{r.date}</span>
                      </div>
                      <p className="text-sm text-neutral-300 flex-grow">{r.summary}</p>
                      {r.doi && <p className="text-xs text-neutral-400 break-words">{blog.paper.doi}: <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener" className="text-link">{r.doi}</a></p>}
                      {r.url && (
                          <a href={r.url} target="_blank" rel="noopener" aria-label={`${research.button}: ${r.title}`} className="accent-button">
                              {research.button} <ArrowRight className="w-4 h-4" />
                          </a>
                      )}
                  </div>
              ))}
            </div>
            <section className="space-y-6 pt-4">
              <h2 className="text-xl font-bold text-white border-b border-neutral-800 pb-2">{research.talksTitle}</h2>
              <EventList events={research.talks} heading="h3" />
            </section>
          </div>
        )}

        {activeTab === 'active' && (
          <div id="viewport_active" className="space-y-10">
            <PageHeading tab={tab} text={building.heading} accent={activeAccent} />
            <p className="text-base text-neutral-200"><RichText text={building.intro} /></p>
            {building.groups.map(group => (
            <section key={group.id} className="space-y-6">
              <div className="space-y-1 border-b border-neutral-800 pb-3">
                <h2 className="text-2xl font-extrabold tracking-tight text-white">{group.title}</h2>
                <p className="text-sm text-neutral-300">{group.text}</p>
              </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8">
              {building.projects.filter(project => project.group === group.id).map(a => (
                  <div key={a.title} id={toAnchor(a.title)} className="frame p-6 2xl:p-8 border border-neutral-800 bg-neutral-950 space-y-3 flex flex-col" style={anchor === toAnchor(a.title) ? { borderColor: activeAccent.primary } : undefined}>
                      <div className="flex items-start justify-between gap-3">
                          <h3 className="min-w-0 wrap-anywhere text-lg font-bold text-white">{a.title}</h3>
                          {a.status && <span className="text-xs px-2 py-0.5 border font-bold uppercase shrink-0" style={{ borderColor: activeAccent.primary, color: activeAccent.accent }}>{a.status}</span>}
                      </div>
                      {a.openSource && <p className="text-xs font-bold flex items-center gap-2" style={{ color: activeAccent.accent }}><Code className="w-4 h-4" /> {building.openSourceLabel}</p>}
                      <p className="text-sm text-white"><RichText text={a.description} /></p>
                      {a.stats && (
                          <dl className="grid grid-cols-2 gap-px bg-neutral-700 border border-neutral-700">
                              {a.stats.map(stat => (
                                  <div key={stat.label} className="flex flex-col-reverse justify-end bg-neutral-950 p-3">
                                      <dt className="text-xs text-neutral-300">{stat.label}</dt>
                                      <dd className="text-xl font-extrabold tracking-tight" style={{ color: activeAccent.accent }}>{stat.value}</dd>
                                  </div>
                              ))}
                          </dl>
                      )}
                      {a.problem && <div className="text-xs text-neutral-200 italic">{building.problemLabel} {a.problem}</div>}
                      {a.architecture && <div className="text-xs text-neutral-200 italic">{building.architectureLabel} {a.architecture}</div>}
                      {a.notes && (
                          <ul className="space-y-2 border-l border-neutral-700 pl-3">
                              {a.notes.map(note => (
                                  <li key={note.date + note.text} className="text-xs text-neutral-200">
                                      <span className="block text-neutral-300">{note.date}</span>
                                      <RichText text={note.text} />
                                  </li>
                              ))}
                          </ul>
                      )}
                      {a.links && <div className="mt-auto pt-2"><LinkButtons links={a.links} subject={a.title} /></div>}
                  </div>
              ))}
            </div>
            </section>
            ))}
          </div>
        )}

        {activeTab === 'journey' && <StoryPage tab="journey" story={CONTENT.journey} accent={activeAccent} moving={moving} />}
        {activeTab === 'peacedrop' && <StoryPage tab="peacedrop" story={CONTENT.peacedrop} accent={activeAccent} moving={moving} />}

        {activeTab === 'consult' && (
          <div id="viewport_consult" className="space-y-10">
            <PageHeading tab={tab} text={consult.heading} accent={activeAccent} />
            <section className="space-y-6">
              <div className="text-neutral-200 text-base max-w-[75ch]"><RichText text={consult.intro} boldClassName="font-bold" /></div>
              
              {/* One below the other on every screen, so that each option stands on its own. */}
              <ol className="space-y-8 sm:space-y-10 max-w-5xl">
                {consult.services.map((service, i) => (
                  <li key={service.title} className="frame border-2 bg-neutral-950" style={{ borderColor: `color-mix(in srgb, ${activeAccent.primary} 45%, var(--color-black))` }}>
                    <div className="flex items-stretch" style={{ backgroundColor: `color-mix(in srgb, ${activeAccent.primary} var(--tint), var(--color-black))` }}>
                      <span aria-hidden="true" className="flex items-center justify-center w-14 sm:w-20 shrink-0 text-3xl font-extrabold text-black" style={{ backgroundColor: activeAccent.primary }}>{i + 1}</span>
                      <h2 className="min-w-0 px-4 sm:px-6 py-4 text-xl sm:text-2xl font-extrabold text-white tracking-tight">{service.title}</h2>
                    </div>
                    <div className="p-5 sm:p-6 space-y-5">
                      <p className="text-sm font-bold" style={{ color: activeAccent.accent }}>{service.duration}</p>
                      <p className="text-base text-neutral-200 max-w-[70ch]">{service.description}</p>
                      <a href={consult.bookingUrl} target="_blank" rel="noopener" aria-label={`${service.button}: ${service.title}`} className="accent-button w-full sm:w-auto">
                        {service.button} <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </li>
                ))}
              </ol>

              <h2 className="text-xl font-extrabold text-white uppercase tracking-tight pt-6 border-t border-neutral-800">{consult.walletsTitle}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-8">
                {consult.wallets.map(({ symbol, name, note, address }) => {
                  const { primary: color, accent, on } = getWalletAccent(symbol);

                  return (
                    <div key={symbol} className="frame p-6 2xl:p-8 border border-neutral-800 bg-neutral-950 flex flex-col gap-4 rounded-none text-center">
                      <div className="text-base font-bold uppercase" style={{ color }}>{name}</div>
                      <div className="text-xs text-neutral-300">{note}</div>
                      {/* In full, so that it can be compared after pasting, or selected by hand. */}
                      <code className="grow flex items-center justify-center text-xs font-bold py-3 break-all text-balance select-all">{address}</code>
                      <div className="mt-2 flex justify-center z-10 relative">
                          <button 
                              type="button"
                              onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  copyAddressToClipboard(address, symbol);
                              }}
                              className="accent-button"
                              style={{ '--accent': color, '--accent-text': accent, '--on-accent': on } as React.CSSProperties}
                          >
                            {copiedSymbol === symbol ? <><Check className="w-5 h-5" /> {consult.copiedMessage}</> : <><Copy className="w-5 h-5" /> {consult.copyButton}</>}
                          </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'partners' && (
          <div id="viewport_partners" className="space-y-10">
            <PageHeading tab={tab} text={partners.heading} accent={activeAccent} />
            <p className="text-base text-neutral-200 max-w-[75ch]"><RichText text={partners.intro} /></p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {partners.items.map(cp => (
                <div key={cp.name} className="frame p-6 2xl:p-8 border bg-neutral-950 border-neutral-800 flex flex-col justify-between gap-6 rounded-none">
                  <h2 className="text-xl font-extrabold text-white uppercase tracking-tight">{cp.name}</h2>
                  <p className="text-sm text-neutral-300"><span className="font-bold uppercase text-white">{cp.role}</span> - <RichText text={cp.description} /></p>
                  {cp.url && (
                    <a href={cp.url} target="_blank" rel="noopener" className="accent-button">
                      <span>{partners.button} {cp.name.toUpperCase()}</span><ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div id="viewport_privacy" className="space-y-10">
            <PageHeading tab={tab} text={privacy.heading} accent={activeAccent} />
            <div className="max-w-[80ch] space-y-8 text-neutral-200 text-base">
              <div className="p-6 border border-neutral-800 bg-neutral-950">
                <p className="text-neutral-400 text-xs uppercase mb-2">{privacy.updatedLabel}</p>
                <p className="text-white font-bold">{privacy.updated}</p>
              </div>

              {privacy.sections.map(section => (
                <section key={section.title} className="space-y-4">
                  <h2 className="text-xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-2">{section.title}</h2>
                  {section.text && <p><RichText text={section.text} /></p>}
                  {section.list && (
                    <ul className="space-y-3 ml-4">
                      {section.list.map(item => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-neutral-500">→</span>
                          <span className="min-w-0 break-words"><RichText text={item} /></span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {hasTracking && (
                <button type="button" onClick={resetConsent} className="accent-button">
                  {tracking.consent.change}
                </button>
              )}

              <section className="space-y-4 pt-6 border-t border-neutral-800">
                <h2 className="text-xl font-bold text-white uppercase tracking-tight">{privacy.contactTitle}</h2>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  {privacy.contact.map(entry => (
                    <div key={entry.label} className="p-4 border border-neutral-800 bg-neutral-950">
                      <div className="text-xs text-neutral-400 uppercase mb-1">{entry.label}</div>
                      {entry.url
                        ? <a href={entry.url} {...externalLinkProps(entry.url)} className="text-white font-bold break-words hover:text-neutral-200">{entry.value}</a>
                        : <div className="text-white font-bold">{entry.value}</div>}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
