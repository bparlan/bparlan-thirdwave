// Saves the preview image of every YouTube video in content/site.yaml to public/media/youtube,
// so visitors' browsers contact YouTube only after they press play. Run: npm run video-images
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

const folder = 'public/media/youtube';
mkdirSync(folder, { recursive: true });

const ids = new Set();
const collect = value => {
  if (Array.isArray(value)) value.forEach(collect);
  else if (value && typeof value === 'object') {
    if (typeof value.youtube === 'string') ids.add(value.youtube);
    Object.values(value).forEach(collect);
  }
};
collect(parse(readFileSync('content/site.yaml', 'utf8')));

for (const id of ids) {
  const file = `${folder}/${id}.webp`;
  if (existsSync(file)) continue;
  // Older videos do not have the larger sizes.
  let response;
  for (const size of ['sddefault', 'hqdefault', 'mqdefault']) {
    response = await fetch(`https://i.ytimg.com/vi_webp/${id}/${size}.webp`);
    if (response.ok) break;
  }
  if (!response.ok) {
    console.error(`${id}: no preview image found (${response.status}). Check the video address.`);
    process.exitCode = 1;
    continue;
  }
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  console.log(`saved ${file}`);
}
