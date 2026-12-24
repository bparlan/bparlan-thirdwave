// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const css = readFileSync('src/index.css', 'utf8');
const colorsOf = (start: string) => {
  const from = css.indexOf(start);
  return Object.fromEntries([...css.slice(from, css.indexOf('}', from)).matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi)].map(match => [match[1], match[2]]));
};
const light = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const value = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  }, 0);
const contrast = (a: string, b: string) => {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
const PAGES = ['bio', 'active', 'journey', 'peacedrop', 'consult', 'partners', 'research', 'blog', 'links', 'privacy'];

describe.each([
  ['dark', colorsOf('  :root {')],
  ['light', colorsOf('  :root[data-theme="light"] {')],
])('the %s colors', (_name, colors) => {
  const background = colors['color-black'];

  test('main text is easy to read, but not at full contrast', () => {
    for (const name of ['color-white', 'color-neutral-200']) {
      expect(contrast(colors[name], background)).toBeGreaterThan(9);
      expect(contrast(colors[name], background)).toBeLessThan(17);
    }
    expect(contrast(colors['color-neutral-400'], colors['color-neutral-950'])).toBeGreaterThan(4.5);
  });

  test.each(PAGES)('%s is readable as text and under text', page => {
    expect(contrast(colors[`${page}-text`], background)).toBeGreaterThan(4.5);
    expect(contrast(colors[`${page}-text`], colors['color-neutral-950'])).toBeGreaterThan(4.5);
    expect(contrast(colors[`${page}-on`], colors[page])).toBeGreaterThan(4.5);
  });
});
