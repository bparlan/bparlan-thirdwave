import React from 'react';
import { ThemeAccent } from './Types';
import { getTabIcon } from './ThemeUtils';

interface PageHeadingProps {
  tab: string;
  text: string;
  accent: ThemeAccent;
  as?: 'h1' | 'div';
}

/** The title bar of a page, with the same icon as its menu item. */
export const PageHeading: React.FC<PageHeadingProps> = ({ tab, text, accent, as: Tag = 'h1' }) => (
  <Tag className="text-xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-3 border-b py-4 border-neutral-800">
    {getTabIcon(tab, 'w-7 h-7 shrink-0', { color: accent.primary })}
    <span className="min-w-0 break-words">{text}</span>
  </Tag>
);
