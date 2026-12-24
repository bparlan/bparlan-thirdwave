import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getAccentForTab, getTabIcon } from '../ThemeUtils';
import { CONTENT } from '../../../data';

const { menu, blog } = CONTENT;
// The blog has its own pages, and privacy is linked in the footer: nine items fill the 3x3 menu on phones.
const items = menu.filter(item => item.tab !== 'privacy').flatMap(item => (item.tab === 'links' ? [{ ...blog, tab: 'blog' }, item] : [item]));

interface LeftSidebarProps {
  activeTab: string;
  hoveredTab: string | null;
  setHoveredTab: (tab: string | null) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  hoveredTab,
  setHoveredTab,
}) => {
  return (
    <aside
      className="w-full lg:w-68 xl:w-76 border-b lg:border-b-0 lg:border-r flex flex-col shrink-0 bg-black rounded-none"
      style={{
        borderColor: getAccentForTab(activeTab).primary,
      }}
    >
      <nav className="grid grid-cols-3 lg:flex lg:flex-col lg:flex-1 lg:min-h-0 gap-px w-full bg-neutral-700">
        {items.map(({ tab, address, label, description }) => {
          const tabAccent = getAccentForTab(tab);
          const isSelected = activeTab === tab;
          const isHovered = hoveredTab === tab;

          // The 1px gaps between the items are the lines. The icon always carries the page's color; the box is only tinted, never filled bright.
          const highlighted = isSelected || isHovered;
          const buttonBg = isSelected ? `color-mix(in srgb, ${tabAccent.primary} calc(var(--tint) + 6%), var(--color-black))` : 'var(--color-black)';
          const labelColor = highlighted ? 'var(--color-white)' : 'var(--color-neutral-200)';
          const descColor = highlighted ? 'var(--color-neutral-100)' : 'var(--color-neutral-400)';

          return (
            <a
              key={tab}
              href={address}
              aria-current={isSelected ? 'page' : undefined}
              onMouseEnter={() => setHoveredTab(tab)}
              onMouseLeave={() => setHoveredTab(null)}
              className="px-1 py-2.5 sm:px-3 lg:px-5 lg:py-0 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-3 lg:gap-4 transition-all sm:text-left no-underline group cursor-pointer w-full shrink-0 lg:shrink lg:flex-1 lg:min-h-8 rounded-none bg-black"
              style={{
                backgroundColor: buttonBg,
                boxShadow: highlighted ? `inset 0 0 0 1px ${tabAccent.primary}` : 'none',
              }}
            >
              {getTabIcon(tab, "w-5 h-5 lg:w-6 lg:h-6 shrink-0 transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-6", { color: tabAccent.primary })}
              <div className="font-mono min-w-0 max-w-full sm:flex-1 transition-transform duration-200 lg:group-hover:translate-x-1">
                <span
                  className="block text-[14px] min-[360px]:text-[16px] sm:text-[1.125rem] lg:text-[1.25rem] font-bold tracking-tight truncate leading-tight transition-colors"
                  style={{ color: labelColor }}
                >
                  {label}
                </span>
                <span
                  className="hidden lg:block [@media(max-height:780px)]:hidden text-xs truncate leading-tight mt-1 transition-colors"
                  style={{ color: descColor }}
                >
                  {description}
                </span>
              </div>
              <ChevronRight
                className="ml-auto w-4 h-4 hidden lg:block opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: tabAccent.primary }}
              />
            </a>
          );
        })}
      </nav>
    </aside>
  );
};
