// The site before 24 December 2026 loaded a script with this name. Browsers that
// still hold a saved copy of that page would show a blank screen, so this file
// loads the page again and they get the new site. Safe to delete after March 2027.
const KEY = 'reloaded-old-page';
let done = false;
try {
  done = sessionStorage.getItem(KEY) === '1';
  sessionStorage.setItem(KEY, '1');
} catch {
  // Storage can be blocked. The new page never loads this file, so one reload is enough.
}
if (!done) location.reload();
