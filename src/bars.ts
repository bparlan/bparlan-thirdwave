/**
 * On phones the header and the footer stay on screen, make room while reading down, and return on the way up.
 * It only sets data-bars="hidden" on the page; src/index.css does the rest. Returns a function that stops it.
 */
export const watchBars = (page: HTMLElement) => {
  const JITTER = 8;
  let last = window.scrollY;
  const update = () => {
    const now = Math.max(0, window.scrollY);
    const end = document.documentElement.scrollHeight - window.innerHeight;
    // Always there at the top and at the end of a page. Phones bounce there, which is not a change of direction.
    if (now < 60 || now > end - 60) page.removeAttribute('data-bars');
    else if (Math.abs(now - last) < JITTER) return;
    else page.toggleAttribute('data-bars', now > last);
    last = now;
  };
  window.addEventListener('scroll', update, { passive: true });
  return () => window.removeEventListener('scroll', update);
};
