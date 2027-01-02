# DATA.md

## Overview
Everything shown on the page lives in `content/site.yaml`. It is the only file to edit for words, links and addresses.

## How It Reaches the Page
1. `content/plugin.ts` (a Vite plugin) reads `content/site.yaml` at build time.
2. `content/schema.ts` checks it. Any problem stops the build and names the line and field.
3. `src/data.ts` exports the result as `CONTENT`, which components render.

The YAML parser and validator run only at build time and are not sent to the browser. Types come from the schema (`SiteContent`).

## Newsletter
`about.newsletter.signupUrl` is the newsletter's own page, where people subscribe and confirm by email. Every sign-up button is a plain link to it: this site never collects the address. The part after `#` ticks this letter on that page, so keep it.

## Tracking
`tracking` holds the Google tag ID. `src/tracking.ts` loads it only after the visitor accepts the banner (`ConsentBanner.tsx`). The privacy page has a button to change the choice.

## Projects
`stats` shows large numbers. `{blog.posts}`, `{blog.words}`, `{blog.years}` and similar words are counted from the blog at every build, so they never get old. The list is in `content/plugin.ts`.

Only `title`, `group` and `description` are required. `group` is one of `building.groups`, the parts of the page. `status`, `problem`, `architecture`, `notes` and `links` are optional, and a link without a `url` is shown as "(soon)".

## Pages and Search
Each `menu` entry is a page with its own address, search title and description. After the build, `content/plugin.ts` writes one complete HTML file per page, because most AI crawlers do not run JavaScript and Google does not index `#` addresses. `content/seo.ts` creates the head tags, the profile data for search engines, `sitemap.xml` and `robots.txt`. A page with `draft: true` is marked `noindex` and left out of the sitemap.

Links inside the site (`/peacedrop`, `/building#ownwire`) are checked at build time.

## Articles and the agent service
Each `articles` entry is a long page outside the menu. It borrows the color and "back" link of the menu page in `tab`, and gets its own HTML, search tags, sitemap entry and text copy. `src/pages.ts` joins the menu and the articles into one list of pages.

`agent` is optional and off. See [AGENT_ACCESS.md](AGENT_ACCESS.md).

## Blog
Each post is a Markdown file in `content/blog`. `content/blog.ts` checks the posts, turns them into HTML and makes the feed, the text copies and the redirect list. `src/blog/BlogPages.tsx` draws the pages and `src/blog/render.tsx` lists them. They are finished HTML: the browser gets only `src/blog/client.ts` (text size, search and tracking choice). Texts, categories and old addresses are under `blog` in `content/site.yaml`.

`content/blog/comments.json` holds the approved comments from WordPress, by post, without email addresses. There are no new comments; readers reply by email.

Every post has one `section`. `library` holds texts by other writers and `portfolio` holds old work; both show only the year, because their dates are not reliable. `literature` says that the narrator is not the author. Related posts share the rarest tags and stay inside these three sections.

The outside links were cleaned on 2026-12-24: 61 unsafe, sold or referral links lost their link, 83 dead ones point to the Internet Archive, and 32 became plain text.

Pictures of old posts keep their WordPress address, in `public/wp-content/uploads`. The posts were converted on 2026-12-24 from the backup of 2025-12-07. 56 pictures were missing in the backups checked then. On 2027-01-02 an older backup of 2019 gave back the galleries of the old web design posts and the pictures of seven other posts, each in its first position. Still missing: pictures in `oyungezer`, `islandim`, `lorekeeper-zenginlik-hikayede-saklidir`, `fata-morgana-gemiler-nasil-ucar` and `gelecekten-haberler-3`, and two in the live broadcast post of 2021-04-25; most of them were on other websites. Pictures of the papers are in `public/media/papers`.

`/blog.json` lists every public post as data. ownwire (formerly Darkwire) reads it, so add fields but never rename them. `categories` holds the ids from `content/site.yaml`. Personal and hidden posts are not in it.

## Videos and visuals
Sections of `journey` and `peacedrop` can hold `videos` (YouTube) and `visuals` (files in `public/media`). After adding a video, run `npm run video-images` to save its preview image. The build stops if a file is missing. Large originals belong in `docs/visuals/`, which Git ignores.
