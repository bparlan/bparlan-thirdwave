# CHANGELOG

All notable changes to this project will be documented in this file.

## [Unreleased]
- Moved all page content into `content/site.yaml`, validated at build time
- Connected the newsletter box to Mailchimp, and added tracking that waits for consent
- Made project cards flexible (status, notes, multiple links) and added upcoming projects
- Added SoundCloud and a NEAR wallet; removed the retired WordPress links
- Rewrote the building page from the current GitHub repositories
- Added the journey and PeaceDrop pages, and links to them from the bio
- Gave every page its own address, prerendered HTML, search tags and a sitemap
- Sized the menu for 9 items on desktop and phones
- Enlarged all text, set in one place in `src/index.css`, and let phones scroll the whole page
- Replaced the bright filled buttons with outlined ones that fill on hover
- Added page icons and colors to the menu; renamed journey to digiTale and partners to collabs (`/collabs`)
- Added `llms.txt` and plain-text pages for AI agents (see `AGENT_ACCESS.md`)
- Added article pages (`articles` in the content file): `/metacontext` and `/open-source`
- Licensed the site's code under AGPLv3
- Corrected or removed dead profile links; replaced Casa Caravan with tagmac.dev
- Enlarged all text again, the privacy page most
- Added a globe, a remix helix, a peace drop and a cube as ASCII animations, a hex background and hover effects, about 5 KB compressed and without new packages; still for visitors who prefer less motion
- Filled the digiTale and peaceDrop pages with 13 credited videos and own visuals, and opened both to search engines. YouTube loads only after pressing play
- Wrote each page as `page.html` too, so its address answers without a redirect
- Added `public/assets/index-ClmjZA2G.js`, which reloads the page for browsers that saved the site before the rebuild and would show a blank screen
- Added AstraCastra and Kenshō to collabs, talks and programmes to research, and three more events and a talk to the art pages
- Removed the AI training line from `robots.txt`
- Gave links inside text a dotted underline, solid on hover, and listed video credits one role per line
- Rewrote the texts in one voice, credited collaborators with links, and corrected two research summaries and a date
- Served the font from this site instead of Google, removed the animation library and unused packages, and added share pictures and richer profile data
- Swapped colors: peaceDrop magenta, collabs blue, consult cyan, links yellow. Shared out free space on wide and tall screens
- Added ten events and performances to the digiTale and peaceDrop pages, and made selected text readable on every page color
- Restructured the about page: full-width bio, compact roles and locations, and a newsletter band that stays visible at the bottom of the panel
- Reworked the helix loop, and made the peace sign a fractal zoom over a kaleidoscope
- Turned the three boxes in the top bar into switches for text size, motion and background (`src/comfort.ts`)
- Made page titles lowercase, and marked links inside text with the page color
- Joined the menu items edge to edge, with single lines between them
- Allowed AI training in `robots.txt`, and prepared an A2A agent card that stays off until an agent runs
- Connected Google Analytics, behind the consent banner
- Turned the links page into an icon hub, shareable at `/links`, and restored its search
- Removed the unused second Bitcoin address and corrected the Paragraph and Mastodon links
- Added Vitest and a working test suite
- Initial project bootstrap via OMP bootstrap-project skill
- Normalized repository structure with canonical documentation layer
- Created `.agent/guidance/react-typescript-vite.md` for stack-specific agent guidance
- Updated AGENTS.md with accurate tooling status (Biome/Husky/Volta not installed)
- Fixed SPEC.md data model names and entry point code
- Fixed PLAYBOOK.md testing and environment variable sections
- Created milestones directory structure (active: none, archived: M1)
- Initial commit