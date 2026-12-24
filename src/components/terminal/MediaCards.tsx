import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { CONTENT } from '../../data';
import { RichText, externalLinkProps } from './RichText';

type Section = (typeof CONTENT.journey.sections)[number];
type Video = NonNullable<Section['videos']>[number];
type Event = NonNullable<Section['events']>[number];
type Visual = NonNullable<Section['visuals']>[number];

/** Shows and performances, newest first, one per row. */
export const EventList: React.FC<{ events: Event[]; heading?: 'h3' | 'h4' }> = ({ events, heading: Heading = 'h4' }) => (
  <ul className="divide-y divide-neutral-800">
    {events.map(({ date, title, place, text, url }) => (
      <li key={date + title} className="py-5 first:pt-0 grid sm:grid-cols-[11rem_1fr] xl:grid-cols-[11rem_1fr_1fr] gap-x-8 gap-y-2">
        <p className="text-xs font-bold pt-1" style={{ color: 'var(--accent-text)' }}>{date}</p>
        <div className="min-w-0 space-y-1">
          <Heading className="text-base font-bold text-white leading-snug">
            {url ? <a href={url} {...externalLinkProps(url)} className="text-link">{title}</a> : title}
          </Heading>
          <p className="text-xs text-neutral-400">{place}</p>
        </div>
        {text && <p className="text-sm text-neutral-200 sm:col-start-2 xl:col-start-3"><RichText text={text} /></p>}
      </li>
    ))}
  </ul>
);

/** A YouTube video. Nothing is loaded from YouTube until the visitor presses play. */
export const VideoCard: React.FC<{ video: Video; wide?: boolean }> = ({ video, wide }) => {
  const [playing, setPlaying] = useState(false);
  const { youtube, title, date, length, text, credits } = video;

  return (
    <article className={`flex flex-col gap-4 min-w-0 ${wide ? 'xl:flex-row xl:items-center xl:gap-10' : ''}`}>
      <div className={`aspect-video border border-white bg-neutral-950 overflow-hidden ${wide ? 'xl:w-1/2 shrink-0' : ''}`}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-full h-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`${CONTENT.site.playLabel}: ${title}`} className="group relative block w-full h-full cursor-pointer">
            <img src={`/media/youtube/${youtube}.webp`} alt="" loading="lazy" width={640} height={480} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="play-badge absolute inset-0 m-auto w-16 h-16 flex items-center justify-center">
              <Play className="w-7 h-7" fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-bold text-white leading-snug">{title}</h4>
        <p className="text-xs text-neutral-400">{date} | {length}</p>
        <p className="text-sm text-neutral-200"><RichText text={text} /></p>
        {credits && (
          <ul className="credits pt-2 space-y-1 text-xs text-neutral-200">
            {credits.map(credit => {
              const end = credit.indexOf(': ') + 1;
              return (
                <li key={credit}>
                  <span className="text-neutral-400">{credit.slice(0, end)}</span>
                  <RichText text={credit.slice(end)} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </article>
  );
};

/** A picture, or a short silent loop that plays only while it is on screen and motion is on. */
export const VisualCard: React.FC<{ visual: Visual; moving: boolean }> = ({ visual, moving }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { image, loop, description } = visual;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !window.IntersectionObserver) return;
    if (!moving) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      // Browsers may refuse to start a video, for example to save power. The picture stays then.
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [moving]);

  const className = 'w-full max-w-sm aspect-[2/3] object-cover border border-white';
  return loop ? (
    <video ref={videoRef} src={loop} poster={image} aria-label={description} muted loop playsInline preload="none" className={className} />
  ) : (
    <img src={image} alt={description} loading="lazy" className={className} />
  );
};
