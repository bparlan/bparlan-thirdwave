// Tells search engines which pages changed: npm run indexnow
// IndexNow reaches Bing, Yandex, Naver, Seznam and Yep in one call. Google does not take part.
// Run it after publishing. Without arguments it sends every page of the live sitemap;
// with addresses it sends only those: npm run indexnow -- /blog /2027/01/15/my-new-post/
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://bparlan.com';
// The key is public on purpose: the file at the site's root proves that the sender owns the site.
const key = readdirSync('public').find(file => /^[0-9a-f]{32}\.txt$/.test(file))?.slice(0, -4);
if (!key) throw new Error('No key file in public/. It is named after the key: 32 letters and digits, then .txt');

const live = await fetch(`${SITE}/${key}.txt`);
if (!live.ok || (await live.text()).trim() !== readFileSync(`public/${key}.txt`, 'utf8').trim()) {
  throw new Error('The key file is not online yet. Publish the site first.');
}

const chosen = process.argv.slice(2);
const pages = chosen.length > 0
  ? chosen.map(address => new URL(address, SITE).href)
  : [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList: pages }),
});
console.log(`${pages.length} pages sent, answer ${response.status} ${response.ok ? '(accepted)' : await response.text()}`);
process.exit(response.ok ? 0 : 1);
