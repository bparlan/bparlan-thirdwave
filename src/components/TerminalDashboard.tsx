import React, { useState, useEffect } from 'react';
import { getAccentForTab } from './terminal/ThemeUtils';
import { Header } from './terminal/Header';
import { LeftSidebar } from './terminal/panels/LeftSidebar';
import { MainContent } from './terminal/MainContent';
import { Footer } from './terminal/Footer';
import { HexField } from './terminal/AsciiArt';
import { ConsentBanner } from './terminal/ConsentBanner';
import { CONTENT } from '../data';
import { applyTextSize, type Comfort, DEFAULT_COMFORT, readComfort, saveComfort } from '../comfort';
import { pagesOf } from '../pages';

const { headerWords } = CONTENT.site;
const pages = pagesOf(CONTENT);

/** Splits "/building#darkwire" into its page and project. */
const parseAddress = (address: string) => {
  const [path, anchor = ''] = address.split('#');
  const page = pages.find(item => item.address === (path.replace(/\/$/, '') || '/'));
  return { page: page ?? pages.find(item => item.address === '/')!, anchor };
};

interface TerminalDashboardProps {
  initialPath: string;
}

export default function TerminalDashboard({ initialPath }: TerminalDashboardProps) {
  const [address, setAddress] = useState(initialPath);
  const { page, anchor } = parseAddress(address);
  const activeTab = page.tab;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [hoveredBottomLink, setHoveredBottomLink] = useState<string | null>(null);
  const [hoveredCopySymbol, setHoveredCopySymbol] = useState<string | null>(null);

  // The saved choice exists only in the browser, not in the prerendered page.
  const [comfort, setComfort] = useState<Comfort>(DEFAULT_COMFORT);
  useEffect(() => setComfort(readComfort()), []);
  useEffect(() => applyTextSize(comfort.text), [comfort.text]);
  const changeComfort = (choice: Comfort) => {
    saveComfort(choice);
    setComfort(choice);
  };

  const [typewriterText, setTypewriterText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [isErasing, setIsErasing] = useState(false);

  useEffect(() => {
    const currentWord = headerWords[wordIdx];
    if (!comfort.motion) {
      setTypewriterText(currentWord);
      return;
    }
    let timeoutId: NodeJS.Timeout;
    if (isErasing) {
      if (typewriterText.length > 0) {
        timeoutId = setTimeout(() => setTypewriterText(prev => prev.slice(0, -1)), 60);
      } else {
        setIsErasing(false);
        const remainingIndices = Array.from({ length: headerWords.length }, (_, i) => i).filter(i => i !== wordIdx);
        setWordIdx(remainingIndices[Math.floor(Math.random() * remainingIndices.length)]);
      }
    } else {
      if (typewriterText.length < currentWord.length) {
        timeoutId = setTimeout(() => setTypewriterText(currentWord.substring(0, typewriterText.length + 1)), 110);
      } else {
        timeoutId = setTimeout(() => setIsErasing(true), 1800);
      }
    }
    return () => clearTimeout(timeoutId);
  }, [typewriterText, isErasing, wordIdx, comfort.motion]);

  useEffect(() => {
    const syncAddress = () => setAddress(window.location.pathname + window.location.hash);
    syncAddress();
    window.addEventListener('popstate', syncAddress);
    return () => window.removeEventListener('popstate', syncAddress);
  }, []);

  useEffect(() => {
    document.title = page.searchTitle;
  }, [page]);

  // Links to this site's own pages switch the view without reloading.
  const handleLinkClick = (event: React.MouseEvent) => {
    const href = (event.target as Element).closest('a')?.getAttribute('href');
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    // The blog and other addresses load as normal pages.
    const isPage = pages.some(item => item.address === href?.split('#')[0]);
    if (!href || !isPage || opensNewTab) return;
    event.preventDefault();
    window.history.pushState(null, '', href);
    setAddress(href);
    setSearchQuery('');
  };

  const activeAccent = getAccentForTab(activeTab);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary-color', activeAccent.primary);
    root.style.setProperty('--color-glow-color', activeAccent.glow);
  }, [activeAccent]);

  const copyAddressToClipboard = async (address: string, symbol: string) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(address);
        setCopiedSymbol(symbol);
        setTimeout(() => setCopiedSymbol(null), 2000);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = address;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        setCopiedSymbol(symbol);
        setTimeout(() => setCopiedSymbol(null), 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const filteredLinks = CONTENT.links.items.filter(l => {
    const q = searchQuery.toLowerCase();
    return l.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q) || (l.description && l.description.toLowerCase().includes(q));
  });

  return (
    <div
      id="grand_terminal_screen"
      data-still={comfort.motion ? undefined : ''}
      onClick={handleLinkClick}
      className="relative w-full h-dvh flex flex-col items-stretch justify-start text-neutral-200 bg-black font-mono overflow-y-auto border-[5px] isolate"
      style={{
        borderColor: activeAccent.primary,
        '--accent': activeAccent.primary,
        '--accent-text': activeAccent.accent,
        '--on-accent': activeAccent.isDarkText ? '#000000' : '#ffffff',
      } as React.CSSProperties}
    >
      {comfort.background > 0 && <HexField color={activeAccent.accent} strength={comfort.background} moving={comfort.motion} />}
      <Header activeAccent={activeAccent} pageLabel={page.label} typewriterText={typewriterText} comfort={comfort} setComfort={changeComfort} />
      {/* Desktop scrolls only the content; phones scroll the whole page, to leave room for reading. */}
      <div className="flex-1 flex flex-col lg:flex-row items-stretch justify-start lg:min-h-0">
        <LeftSidebar
          activeTab={activeTab}
          hoveredTab={hoveredTab}
          setHoveredTab={setHoveredTab}
        />
        <MainContent
          activeTab={activeTab}
          article={page.article}
          moving={comfort.motion}
          anchor={anchor}
          activeAccent={activeAccent}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filteredLinks={filteredLinks}
          copiedSymbol={copiedSymbol}
          hoveredCopySymbol={hoveredCopySymbol}
          setHoveredCopySymbol={setHoveredCopySymbol}
          copyAddressToClipboard={copyAddressToClipboard}
        />
      </div>
      <ConsentBanner accentColor={activeAccent.primary} />
      <Footer
          activeAccent={activeAccent}
          hoveredBottomLink={hoveredBottomLink}
          setHoveredBottomLink={setHoveredBottomLink}
        />
    </div>
  );
}
