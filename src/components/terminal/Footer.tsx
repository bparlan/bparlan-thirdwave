import React from 'react';
import { ThemeAccent } from './Types';
import { CONTENT } from '../../data';

interface FooterProps {
  activeAccent: ThemeAccent;
  hoveredBottomLink: string | null;
  setHoveredBottomLink: (link: string | null) => void;
}

const { footer } = CONTENT;

export const Footer: React.FC<FooterProps> = ({ activeAccent, hoveredBottomLink, setHoveredBottomLink }) => {
  return (
    // English capitals, also on Turkish pages: OWNWIRE, not OWNWİRE.
    <footer
      lang="en"
      className="border-t px-1 py-1 lg:px-4 lg:py-3 text-[clamp(11px,3.75vw,16px)] lg:text-xs leading-tight whitespace-nowrap font-mono font-bold tracking-tight flex flex-col lg:flex-row justify-between items-center bg-black lg:gap-2 select-none shrink-0 rounded-none transition-colors duration-200"
      style={{ borderColor: activeAccent.primary, color: activeAccent.primary }}
    >
      {/* Two rows on phones: the links, then the name. One row on desktop. */}
      <div className="flex items-center justify-between sm:justify-center gap-x-1 w-full lg:w-auto">
        {footer.links.map((link, idx, arr) => {
          const isHovered = hoveredBottomLink === link.label;
          const commonProps = {
            className: "px-1 sm:px-2 py-1 lg:py-0.5 transition-all duration-200 no-underline select-all rounded-none uppercase",
            onMouseEnter: () => setHoveredBottomLink(link.label),
            onMouseLeave: () => setHoveredBottomLink(null),
            style: {
              backgroundColor: isHovered ? activeAccent.primary : 'transparent',
              color: isHovered
                ? activeAccent.on
                : 'var(--color-white)'
            }
          };
          return (
            <React.Fragment key={link.label}>
              {link.tab ? (
                <a href={CONTENT.menu.find(item => item.tab === link.tab)!.address} {...commonProps}>
                  {link.label}
                </a>
              ) : (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener"
                  {...commonProps}
                >
                  {link.label}
                  {link.description && <span className="sr-only">: {link.description}</span>}
                </a>
              )}
              {idx < arr.length - 1 && (
                <span className="text-neutral-600 select-none hidden sm:inline px-1">//</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div className="uppercase font-bold tracking-tight text-neutral-300">
        {footer.copyright} |{' '}
        <a
          href={footer.statusLink.url}
          target="_blank"
          rel="noopener"
          className="inline-block px-1 sm:px-2 py-1 lg:py-0.5 transition-all duration-200 underline decoration-dotted underline-offset-4 hover:decoration-solid rounded-none select-all"
          onMouseEnter={() => setHoveredBottomLink('uptime')}
          onMouseLeave={() => setHoveredBottomLink(null)}
          style={{
            backgroundColor: hoveredBottomLink === 'uptime' ? activeAccent.primary : 'transparent',
            color: hoveredBottomLink === 'uptime'
              ? activeAccent.on
              : 'var(--color-white)'
          }}
        >
          {footer.statusLink.label}
        </a>
      </div>
    </footer>
  );
};
