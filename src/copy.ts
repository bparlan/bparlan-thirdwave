/** The older way to copy. It works in browsers that refuse the newer one. */
const copyBySelecting = (text: string) => {
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  // Out of sight, and without moving the page.
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.append(field);
  const before = document.activeElement as HTMLElement | null;
  field.select();
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    before?.focus();
  }
};

/** Copies a text, and says whether it worked. Some browsers and settings refuse the first way. */
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyBySelecting(text);
  }
};
