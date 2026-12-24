# DATA.md

## Overview
Everything shown on the page lives in `content/site.yaml`. It is the only file to edit for words, links and addresses.

## How It Reaches the Page
1. `content/plugin.ts` (a Vite plugin) reads `content/site.yaml` at build time.
2. `content/schema.ts` checks it. Any problem stops the build and names the line and field.
3. `src/data.ts` exports the result as `CONTENT`, which components render.

The YAML parser and validator run only at build time and are not sent to the browser. Types come from the schema (`SiteContent`).

## Newsletter
`about.newsletter.mailchimpUrl` turns on the Mailchimp signup form. Without it, the button links to `fallbackUrl`.

## Tracking
`tracking` holds the Google tag ID and the Mailchimp site script. `src/tracking.ts` loads them only after the visitor accepts the banner (`ConsentBanner.tsx`). The privacy page has a button to change the choice.

## Projects
Only `title` and `description` are required. `status`, `problem`, `architecture`, `notes` and `links` are optional, and a link without a `url` is shown as "(soon)".

## Pages and Search
Each `menu` entry is a page with its own address, search title and description. After the build, `content/plugin.ts` writes one complete HTML file per page, because most AI crawlers do not run JavaScript and Google does not index `#` addresses. `content/seo.ts` creates the head tags, the profile data for search engines, `sitemap.xml` and `robots.txt`. A page with `draft: true` is marked `noindex` and left out of the sitemap.

Links inside the site (`/peacedrop`, `/building#darkwire`) are checked at build time.

## Articles and the agent service
Each `articles` entry is a long page outside the menu. It borrows the color and "back" link of the menu page in `tab`, and gets its own HTML, search tags, sitemap entry and text copy. `src/pages.ts` joins the menu and the articles into one list of pages.

`agent` is optional and off. See [AGENT_ACCESS.md](AGENT_ACCESS.md).

## Videos and visuals
Sections of `journey` and `peacedrop` can hold `videos` (YouTube) and `visuals` (files in `public/media`). After adding a video, run `npm run video-images` to save its preview image. The build stops if a file is missing. Large originals belong in `docs/visuals/`, which Git ignores.
