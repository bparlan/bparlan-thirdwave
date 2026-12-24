import React, { useEffect, useState } from 'react';
import { CONTENT } from '../../data';
import { type Consent, hasTracking, loadTracking, readConsent, saveConsent } from '../../tracking';

const { consent: text } = CONTENT.tracking;
const privacyPage = CONTENT.menu.find(item => item.tab === 'privacy');

interface ConsentBannerProps {
  accentColor: string;
}

/** The question itself. On blog pages, src/blog/client.ts listens to the buttons. */
export const ConsentBox: React.FC<ConsentBannerProps & { onChoose?: (choice: Consent) => void }> = ({ accentColor, onChoose }) => (
  <section aria-label={text.title} className="border-t px-4 py-3 bg-neutral-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 sticky bottom-0 z-10 lg:static" style={{ borderColor: accentColor }}>
    <p className="text-xs text-neutral-200">
      {text.message}{' '}
      {privacyPage && <a href={privacyPage.address} className="text-link">{text.privacyLink}</a>}
    </p>
    <div className="flex gap-2 shrink-0">
      <button type="button" data-consent="denied" onClick={() => onChoose?.('denied')} className="accent-button">{text.decline}</button>
      <button type="button" data-consent="granted" onClick={() => onChoose?.('granted')} className="accent-button">{text.accept}</button>
    </div>
  </section>
);

export const ConsentBanner: React.FC<ConsentBannerProps> = ({ accentColor }) => {
  const [consent, setConsent] = useState<Consent | null | 'unknown'>('unknown');

  // The saved choice exists only in the browser, not in the prerendered page.
  useEffect(() => setConsent(readConsent()), []);

  useEffect(() => {
    if (consent === 'granted') loadTracking();
  }, [consent]);

  if (!hasTracking || consent) return null;

  const choose = (choice: Consent) => {
    saveConsent(choice);
    setConsent(choice);
  };

  return <ConsentBox accentColor={accentColor} onChoose={choose} />;
};
