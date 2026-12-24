import React from 'react';
import { CONTENT } from '../../data';
import { AsciiScene } from './AsciiArt';
import { PageHeading } from './PageHeading';
import { EventList, VideoCard, VisualCard } from './MediaCards';
import { LinkButtons } from './LinkButtons';
import { RichText } from './RichText';
import { ThemeAccent } from './Types';

interface StoryPageProps {
  tab: 'journey' | 'peacedrop';
  story: typeof CONTENT.journey;
  accent: ThemeAccent;
  moving: boolean;
}

/** A page with its own story, used by ~/journey and ~/peacedrop. */
export const StoryPage: React.FC<StoryPageProps> = ({ tab, story, accent, moving }) => (
  <div id={`viewport_${tab}`} className="space-y-10">
    <PageHeading tab={tab} text={story.heading} accent={accent} />
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className={`min-w-0 max-w-3xl ${story.logo ? 'space-y-6' : 'space-y-3'}`}>
        <h2 className="wrap-anywhere text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {story.logo ? <img src={story.logo.image} alt={story.title} width={story.logo.width} height={story.logo.height} className="white-logo w-full max-w-2xl h-auto" /> : story.title}
        </h2>
        <p className="text-base text-neutral-200 leading-relaxed"><RichText text={story.intro} /></p>
      </div>
      <AsciiScene scene={tab === 'journey' ? 'remix' : 'drop'} color={accent.accent} moving={moving} phone />
    </div>
    {story.sections.map(({ title, text, events, videos, visuals, links }) => {
      // One video stands beside the text. Without a text, it stands beside its own title.
      const beside = videos?.length === 1 && Boolean(text);
      return (
        <section key={title} className="space-y-6 pt-4">
          <h3 className="text-xl font-bold text-white border-b border-neutral-800 pb-2">
            {title} {!text && !events && !videos && <span className="text-neutral-400">{CONTENT.building.soonLabel}</span>}
          </h3>
          <div className={visuals || beside ? 'flex flex-col xl:flex-row gap-6 xl:gap-10' : ''}>
            {(text || links) && (
              <div className="space-y-5 max-w-[75ch] flex-1">
                {text && <p className="text-base text-neutral-200 leading-relaxed whitespace-pre-line"><RichText text={text} /></p>}
                {links && <LinkButtons links={links} subject={title} />}
              </div>
            )}
            {visuals && (
              <div className="grid grid-cols-2 gap-4 flex-1 max-w-xl">
                {visuals.map(visual => <VisualCard key={visual.image} visual={visual} moving={moving} />)}
              </div>
            )}
            {beside && <div className="flex-1 min-w-0"><VideoCard video={videos[0]} /></div>}
          </div>
          {events && <EventList events={events} />}
          {videos && !beside && (
            <div className={`grid gap-x-8 gap-y-10 ${videos.length > 1 ? 'md:grid-cols-2' : ''} ${videos.length > 2 ? '2xl:grid-cols-3' : ''}`}>
              {videos.map(video => <VideoCard key={video.youtube} video={video} wide={videos.length === 1} />)}
            </div>
          )}
        </section>
      );
    })}
    <section className="space-y-3">
      <h3 className="text-lg font-bold text-white">{story.linksTitle}</h3>
      <LinkButtons links={story.links} subject={story.title} />
    </section>
  </div>
);
