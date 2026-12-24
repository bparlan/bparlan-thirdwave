/** How a visitor likes to see the site. Kept in their browser only. */
export interface Comfort {
  /** 0 normal, 1 big, 2 bigger */
  text: number;
  motion: boolean;
  /** Light colors instead of dark ones. */
  light: boolean;
}

const STORAGE_KEY = 'comfort';
const TEXT_SIZES = ['', '112.5%', '125%'];

export const DEFAULT_COMFORT: Comfort = { text: 0, motion: true, light: false };

/** The saved choice. Without one, motion follows the visitor's system setting. */
export const readComfort = (): Comfort => {
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const fallback = { ...DEFAULT_COMFORT, motion: !calm };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    const level = (value: unknown, otherwise: number) => (value === 0 || value === 1 || value === 2 ? value : otherwise);
    return {
      text: level(saved?.text, fallback.text),
      motion: typeof saved?.motion === 'boolean' ? saved.motion : fallback.motion,
      light: saved?.light === true,
    };
  } catch {
    return fallback;
  }
};

export const saveComfort = (comfort: Comfort) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comfort));
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
};

/** Every size on the site follows the root size, so one value scales them all. */
export const applyTextSize = (text: number) => {
  document.documentElement.style.fontSize = TEXT_SIZES[text];
};

/** The colors themselves are in src/index.css. index.html and blog.html do the same before the first paint. */
export const applyTheme = (light: boolean) => {
  if (light) document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  const color = getComputedStyle(document.documentElement).getPropertyValue('--color-black').trim();
  if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
};
