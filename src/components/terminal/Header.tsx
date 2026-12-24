import React from 'react';
import { ThemeAccent } from './Types';
import type { Comfort } from '../../comfort';
import { ComfortSwitches } from './ComfortSwitches';
import { CONTENT } from '../../data';

interface HeaderProps {
  activeAccent: ThemeAccent;
  pageLabel: string;
  typewriterText: string;
  comfort: Comfort;
  setComfort: (comfort: Comfort) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeAccent, pageLabel, typewriterText, comfort, setComfort }) => {
  return (
    <header
      className="top-bar border-b h-[calc(2.5rem+1px)] sm:h-[calc(3rem+1px)] flex items-stretch justify-between text-xs font-mono font-bold tracking-tight uppercase shrink-0 rounded-none bg-neutral-950"
      style={{
        borderColor: activeAccent.primary,
        color: activeAccent.primary
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <ComfortSwitches comfort={comfort} onChange={setComfort} />
        <span className="ml-1 sm:ml-2 font-mono text-[14px] sm:text-xs tracking-tight uppercase truncate">
          <span style={{ color: activeAccent.accent }}>{CONTENT.site.headerName}</span> <span className="text-neutral-600">//</span> <span id="header_word" aria-hidden="true" className="text-white font-extrabold">{typewriterText}</span><span aria-hidden="true" className="text-white animate-blink-sharp select-none ml-0.5">█</span>
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono border-l px-4 shrink-0 tracking-tight font-bold" style={{ borderColor: activeAccent.primary, color: activeAccent.accent }}>
        <span>{CONTENT.site.workspaceLabel}</span>
        <span className="font-extrabold normal-case" style={{ color: activeAccent.accent }}>{pageLabel}</span>
      </div>
    </header>
  );
};
