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
    <footer
      className="border-t px-1 py-1 sm:px-4 sm:py-3 text-[clamp(0.6875rem,3.45vw,1rem)] sm:text-xs font-mono font-bold tracking-tight flex flex-row justify-between items-center bg-black sm:gap-2 select-none shrink-0 rounded-none transition-colors duration-200"
      style={{ borderColor: activeAccent.primary, color: activeAccent.primary }}
    >
      <div className="flex sm:flex-wrap items-center justify-between sm:justify-center gap-x-1 gap-y-1 grow sm:grow-0">
        {footer.links.map((link, idx, arr) => {
          const isHovered = hoveredBottomLink === link.label;
          const commonProps = {
            className: "px-1 sm:px-2 py-2 sm:py-0.5 transition-all duration-200 no-underline select-all rounded-none uppercase",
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
        {/* Phones show the links on one line. The name is in the header there. */}
        <span className="hidden sm:inline">{footer.copyright} |{' '}</span>
        <a
          href={footer.statusLink.url}
          target="_blank"
          rel="noopener"
          className="px-1 sm:px-2 py-2 sm:py-0.5 transition-all duration-200 underline decoration-dotted underline-offset-4 hover:decoration-solid rounded-none select-all"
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
