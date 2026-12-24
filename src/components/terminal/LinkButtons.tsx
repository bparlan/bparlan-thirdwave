import React from 'react';
import { ExternalLink } from 'lucide-react';
import { CONTENT } from '../../data';
import { externalLinkProps } from './RichText';

interface LinkButtonsProps {
  links: { label: string; url?: string; icon?: string }[];
  /** What the links belong to, so that five "VIEW REPO" links can be told apart without seeing the page. */
  subject: string;
}

/** Buttons in a row. One without a link is shown greyed out as "(soon)". */
export const LinkButtons: React.FC<LinkButtonsProps> = ({ links, subject }) => (
  <div className="flex flex-wrap gap-3">
    {links.map(({ label, url, icon }) => url ? (
      <a key={label} href={url} {...externalLinkProps(url)} aria-label={`${label}: ${subject}`} className="accent-button">
        {icon && <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0"><path d={icon} /></svg>}
        {label} {url.startsWith('http') && !icon && <ExternalLink className="w-4 h-4" />}
      </a>
    ) : (
      <span key={label} className="inline-flex items-center text-sm border border-dashed border-neutral-600 px-4 py-2 font-bold text-neutral-400">
        {label} {CONTENT.building.soonLabel}
      </span>
    ))}
  </div>
);
