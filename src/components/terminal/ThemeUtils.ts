import type { ThemeAccent } from './Types';
import { Terminal, Globe, BookOpen, Layers, Zap, Folder, Shield, Compass, Disc3, PenLine } from 'lucide-react';
import React from 'react';

/** The colors of a page. Their values, for dark and light, are in src/index.css. */
export const getAccentForTab = (tab: string): ThemeAccent => ({
  primary: `var(--${tab})`,
  accent: `var(--${tab}-text)`,
  on: `var(--${tab}-on)`,
});

/** A bright brand color, darkened in light mode until it can be read. */
const vivid = (color: string) => `color-mix(in srgb, ${color} var(--vivid), #000000)`;

const WALLET_COLORS: Record<string, [string, string]> = {
  BTC: ['#f97316', '#fb923c'],
  ETH: ['#3b82f6', '#60a5fa'],
  NEAR: ['#00ec97', '#5ff5c0'],
  SOL: ['#a855f7', '#c084fc'],
};
export const getWalletAccent = (symbol: string): ThemeAccent => {
  const [primary, accent] = WALLET_COLORS[symbol.toUpperCase()] ?? ['#a3a3a3', '#e5e5e5'];
  return { primary: vivid(primary), accent: vivid(accent), on: 'var(--color-black)' };
};

const CATEGORY_COLORS: Record<string, string> = {
  social: '#5b9bff',
  media: '#ff6b6b',
  writing: '#f59e0b',
  formality: '#a8a8a8',
  community: '#ff6bb3',
  aggregator: '#10b981',
};
export const getCategoryColor = (category: string) => vivid(CATEGORY_COLORS[category.toLowerCase()] ?? '#06b6d4');

export const getTabIcon = (id: string, className: string, style: React.CSSProperties): React.ReactElement => {
  switch (id) {
    case 'bio': return React.createElement(Terminal, { className, style });
    case 'links': return React.createElement(Globe, { className, style });
    case 'research': return React.createElement(BookOpen, { className, style });
    case 'active': return React.createElement(Folder, { className, style });
    case 'consult': return React.createElement(Layers, { className, style });
    case 'partners': return React.createElement(Zap, { className, style });
    case 'journey': return React.createElement(Compass, { className, style });
    case 'peacedrop': return React.createElement(Disc3, { className, style });
    case 'blog': return React.createElement(PenLine, { className, style });
    case 'privacy': return React.createElement(Shield, { className, style });
    default: return React.createElement(Folder, { className, style });
  }
};
