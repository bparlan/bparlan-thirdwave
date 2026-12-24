import '../index.css';
import { applyTextSize, readComfort, saveComfort } from '../comfort';
import { loadTracking, readConsent, saveConsent } from '../tracking';

// Text size: the same saved choice as on the other pages.
let comfort = readComfort();
applyTextSize(comfort.text);
document.getElementById('text_size')?.addEventListener('click', () => {
  comfort = { ...comfort, text: (comfort.text + 1) % 3 };
  saveComfort(comfort);
  applyTextSize(comfort.text);
});

// Tracking: loads only after the visitor agreed, here or on another page.
const banner = document.getElementById('consent');
if (readConsent() === 'granted') loadTracking();
if (banner && !readConsent()) {
  banner.hidden = false;
  banner.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach(button =>
    button.addEventListener('click', () => {
      const choice = button.dataset.consent === 'granted' ? 'granted' : 'denied';
      saveConsent(choice);
      banner.hidden = true;
      if (choice === 'granted') loadTracking();
    }),
  );
}

// Search in the list of posts, by title.
const search = document.getElementById('post_search');
if (search) {
  search.hidden = false;
  const simple = (value: string) => value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
  const rows = [...document.querySelectorAll<HTMLElement>('[data-post]')].map(row => ({ row, title: simple(row.textContent ?? '') }));
  search.querySelector('input')!.addEventListener('input', event => {
    const query = simple((event.target as HTMLInputElement).value.trim());
    for (const { row, title } of rows) row.hidden = !title.includes(query);
    document.querySelectorAll<HTMLElement>('[data-year]').forEach(year => (year.hidden = !year.querySelector('[data-post]:not([hidden])')));
    document.getElementById('no_results')!.hidden = rows.some(({ row }) => !row.hidden);
  });
}

// The index of a post: marks the part being read, and closes the list on phones after a choice.
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-index]')];
if (links.length > 0) {
  const bar = document.getElementById('index_bar') as HTMLDetailsElement;
  const place = bar.querySelector('[data-index-place]')!;
  const current = bar.querySelector('[data-index-current]')!;
  const label = current.textContent;
  const headings = [...new Set(links.map(link => link.dataset.index!))].map(id => document.getElementById(id)!);
  let shown = -2;

  const mark = () => {
    // The last heading that has passed the bar at the top. At the end of the page, short last parts count too.
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const now = atEnd ? headings.length - 1 : headings.filter(heading => heading.getBoundingClientRect().top < 130).length - 1;
    if (now === shown) return;
    shown = now;
    for (const link of links) {
      if (link.dataset.index === headings[now]?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    place.textContent = now < 0 ? String(headings.length) : `${now + 1}/${headings.length}`;
    current.textContent = links[now]?.textContent ?? label;
  };
  let waiting = false;
  window.addEventListener(
    'scroll',
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        mark();
      });
    },
    { passive: true },
  );
  mark();
  bar.addEventListener('click', event => {
    if ((event.target as Element).closest('[data-index]')) bar.open = false;
  });
}
