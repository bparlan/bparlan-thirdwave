// Checks every outside link in the blog and lists the ones that need care: npm run check-links
// It changes nothing. Run it once a month, or ask an agent to do so and repair what it finds.
import { readdirSync, readFileSync } from 'node:fs';

const FOLDER = 'content/blog';
const AT_ONCE = 80;
// Words on a page that suggest its address was sold or taken over.
const SUSPICIOUS = /domain (is )?for sale|buy this domain|parked (at|free)|hugedomains|sedoparking|casino|kumar|bahis sitesi|bóng đá/i;
const host = url => new URL(url).hostname.replace(/^www\./, '');
const family = url => host(url).split('.').slice(-2).join('.').replace('twitter.com', 'x.com');

const links = new Map();
for (const file of readdirSync(FOLDER).filter(name => name.endsWith('.md'))) {
  const text = readFileSync(`${FOLDER}/${file}`, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const [, inText, alone] of text.matchAll(/\]\((https?:\/\/[^)\s]+)|^(https:\/\/\S+)$/gm)) {
    // Markdown writes some characters with a \ in front.
    const url = (inText ?? alone).replace(/\\(.)/g, '$1');
    links.set(url, [...(links.get(url) ?? []), file]);
  }
}

const check = async url => {
  const video = url.match(/youtube\.com\/watch\?v=([\w-]{11})/);
  const target = video ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
  try {
    const response = await fetch(target, { headers: { 'User-Agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(7_000) });
    if (response.status === 404 || response.status === 410) return ['DEAD', response.status];
    if (video || !response.ok) return null;
    const title = (await response.text()).match(/<title[^>]*>([\s\S]{0,200}?)<\/title>/i)?.[1].trim() ?? '';
    if (SUSPICIOUS.test(title)) return ['UNSAFE?', title];
    if (family(response.url) !== family(url)) return ['MOVED', response.url];
    return null;
  } catch (error) {
    // A name that no longer exists can be bought by anyone, so it is as urgent as a dead page.
    return error.cause?.code === 'ENOTFOUND' ? ['DEAD', 'the domain no longer exists'] : null;
  }
};

const queue = [...links.keys()].filter(url => !url.includes('web.archive.org'));
const found = [];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const result = await check(url);
      if (result) found.push([...result, url, links.get(url).join(', ')]);
    }
  }),
);
for (const kind of ['UNSAFE?', 'DEAD', 'MOVED']) {
  const rows = found.filter(([type]) => type === kind);
  console.log(`\n${kind}: ${rows.length}`);
  for (const [, why, url, files] of rows) console.log(`  ${url}\n    ${why} | ${files}`);
}
console.log(`\n${links.size} links checked.`);
process.exit(found.some(([kind]) => kind !== 'MOVED') ? 1 : 0);
