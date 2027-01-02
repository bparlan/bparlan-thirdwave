import '../index.css';
import { watchBars } from '../bars';
import { applyTextSize, applyTheme, type Comfort, readComfort, saveComfort } from '../comfort';
import { drawHexField, followMouse, runFrames } from '../components/terminal/hexField';
import { copyText } from '../copy';
import { CONTENT } from '../data';
import { loadTracking, readConsent, saveConsent } from '../tracking';

// The three switches in the top bar, with the same saved choice as on the other pages.
const { comfort: words, headerWords } = CONTENT.site;
const screen = document.getElementById('grand_terminal_screen')!;
const canvas = document.getElementById('background') as HTMLCanvasElement;
const switchFor = (name: string) => document.querySelector<HTMLButtonElement>(`[data-switch="${name}"]`)!;
const pauseIcon = switchFor('motion').innerHTML;
const playIcon = document.getElementById('play_icon')!.innerHTML;
const sunIcon = switchFor('light').innerHTML;
const moonIcon = document.getElementById('moon_icon')!.innerHTML;

let comfort = readComfort();
let stopBackground = () => {};
followMouse();
watchBars(screen);

const showComfort = () => {
  const { text, motion, light } = comfort;
  applyTextSize(text);
  applyTheme(light);
  screen.toggleAttribute('data-still', !motion);
  stopBackground();
  stopBackground = runFrames(time => drawHexField(canvas, time), 12, motion, 1);

  const name = (button: HTMLButtonElement, label: string) => {
    button.title = label;
    button.setAttribute('aria-label', label);
  };
  (switchFor('text').firstElementChild as HTMLElement).style.fontSize = `${0.875 + text * 0.2}rem`;
  switchFor('motion').innerHTML = motion ? pauseIcon : playIcon;
  switchFor('light').innerHTML = light ? moonIcon : sunIcon;
  name(switchFor('text'), `${words.textSize}: ${words.textSizes[text]}`);
  name(switchFor('motion'), `${words.motion}: ${motion ? words.motionOn : words.motionOff}`);
  name(switchFor('light'), `${words.colors}: ${light ? words.colorsLight : words.colorsDark}`);
};
const change = (part: Partial<Comfort>) => {
  comfort = { ...comfort, ...part };
  saveComfort(comfort);
  showComfort();
};
switchFor('text').addEventListener('click', () => change({ text: (comfort.text + 1) % 3 }));
switchFor('motion').addEventListener('click', () => change({ motion: !comfort.motion }));
switchFor('light').addEventListener('click', () => change({ light: !comfort.light }));
showComfort();

// The word that types itself in the top bar.
const headerWord = document.getElementById('header_word')!;
let word = 0;
let letters = headerWords[0].length;
let erasing = false;
const type = () => {
  if (!comfort.motion) {
    headerWord.textContent = headerWords[word];
    setTimeout(type, 1000);
    return;
  }
  const whole = headerWords[word].length;
  if (erasing && letters === 0) {
    erasing = false;
    word = (word + 1 + Math.floor(Math.random() * (headerWords.length - 1))) % headerWords.length;
  } else if (!erasing && letters >= whole) {
    erasing = true;
    setTimeout(type, 1800);
    return;
  } else {
    letters += erasing ? -1 : 1;
  }
  headerWord.textContent = headerWords[word].slice(0, letters);
  setTimeout(type, erasing ? 60 : 110);
};
type();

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
  const main = document.querySelector('main')!;
  let shown = -2;

  const mark = () => {
    // The last heading that has passed the bar at the top. At the end of the page, short last parts count too.
    // Phones scroll the page, desktops only the content.
    const area = main.scrollHeight > main.clientHeight + 2 ? main : document.documentElement;
    const atEnd = area.scrollTop > 0 && area.scrollTop + area.clientHeight >= area.scrollHeight - 2;
    const top = area === main ? main.getBoundingClientRect().top : 40;
    const now = atEnd ? headings.length - 1 : headings.filter(heading => heading.getBoundingClientRect().top < top + 100).length - 1;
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
  document.addEventListener(
    'scroll',
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        mark();
      });
    },
    { passive: true, capture: true },
  );
  mark();
  bar.addEventListener('click', event => {
    if ((event.target as Element).closest('[data-index]')) bar.open = false;
  });
}

// The share buttons: phones and tablets open their own share menu, other devices the list of links.
for (const share of document.querySelectorAll<HTMLDetailsElement>('[data-share]')) {
  const { url, title, copied } = share.dataset as Record<string, string>;
  const row = share.querySelector<HTMLElement>('[data-copy-link]')!;
  const button = row.querySelector('button')!;
  const label = button.textContent;
  row.hidden = false;
  button.addEventListener('click', async () => {
    if (!(await copyText(url))) return;
    button.textContent = copied;
    setTimeout(() => (button.textContent = label), 2000);
  });
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    share.querySelector('summary')!.addEventListener('click', event => {
      if (share.open) return;
      event.preventDefault();
      navigator.share({ title, url }).catch((error: DOMException) => {
        // The reader closed the menu: fine. Anything else: show the list instead.
        if (error.name !== 'AbortError') share.open = true;
      });
    });
  }
}
