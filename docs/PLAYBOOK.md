# PLAYBOOK.md

## How to Run, Test, and Deploy

### Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3003`

3. **Run type checking (lint)**
   ```bash
   npm run lint
   ```
   This runs `tsc --noEmit` to check for TypeScript errors.

4. **Build for production**
   ```bash
   npm run build
   ```
   Outputs to `dist/` directory.

5. **Preview production build**
   ```bash
   npm run preview
   ```
   Serves the production build locally for testing.

### Testing
Tests are located in `tests/` and use React Testing Library with Vitest.
- Test files use `.test.tsx` extension
- Run tests with: `npm test`
- `tests/content.test.ts` checks the content rules; `tests/TerminalDashboard.test.tsx` checks navigation, wallet copying, link search and the newsletter link

#### Check on Pull Requests
GitHub runs `.github/workflows/check.yml` on every pull request to `main`: types, tests and the build. A post that breaks a rule fails it, and the log names the file. It publishes nothing. ownwire (formerly Darkwire) waits for the job `check`, so keep that name.

### Deployment

This project is configured to deploy automatically via Coolify when pushing to the `main` branch.

**Coolify Build Settings:**
- Build Command: `npm ci && npm run build`
- Output Directory: `dist/`

To deploy manually:
1. Push to the `main` branch (or configure your CI/CD to trigger on push).
2. Coolify will detect the push, run the build command, and serve the contents of `dist/`.

### Common Tasks

#### Adding a New Page
1. Add its id to `TAB_IDS` and its fields to `content/schema.ts`.
2. Add its `menu` entry and content to `content/site.yaml`.
3. Render it in `MainContent.tsx` (`StoryPage.tsx` suits pages that tell a story).
4. Give it a color and icon in `ThemeUtils.ts`.

The menu is designed for 9 items: 3 x 3 on phones, and filling the full height on desktop. The blog takes one of them; privacy is in the footer instead.

#### Updating Content
1. Edit `content/site.yaml`.
2. Preview with `npm run dev`; the page updates when you save.
3. Run `npm run build` to check it. Mistakes are listed with their line number.
4. Commit and push to `main`; Coolify rebuilds the site.

#### Writing a Blog Post
1. Add a file to `content/blog`, named with the date and the address: `2027-01-15-my-new-post.md`. Use only a-z, 0-9 and `-` in the address.
2. Start it with this block, then write in Markdown:
   ```yaml
   ---
   title: "My new post"
   date: 2027-01-15
   lang: en            # or tr
   section: essays     # or literature, notes, library, portfolio
   description: "One or two sentences for search engines and link previews."
   categories: [english]   # ids from "blog" in content/site.yaml
   tags: ["art", "code"]   # optional; a tag used by two posts gets its own page
   series: my-series   # optional, an id from "blog.series" in content/site.yaml
   time: "14:30"       # only if another post has the same date
   image: "/media/picture.webp"   # optional, a file in public/
   ---
   ```
3. A YouTube or Vimeo address on a line of its own becomes a button. A single line break stays a line break, which suits poems.
   A post with three headings or more gets an index by itself: at the side on wide screens, in a slim bar on phones.
   A picture on a line of its own: `![What it shows](/media/picture.jpg "The text under it")`. The text under it is optional. Several pictures on lines right below each other become a gallery, two in a row. A click opens the full picture.
4. Run `npm run build`. It names the file and the problem if something is wrong.
5. Commit and push. The list, categories, feed, sitemap and text copies update by themselves.

Optional fields:
- `draft: true`: shown only by `npm run dev` and `npm run build:drafts`, never on the live site.
- `readersOnly: true`: a personal post. People find it in the blog's lists, but search engines, feeds and agent files leave it out.
- `unlisted: true`: opens at its address, but is left out of lists, feeds, search engines and agent files.
- `translationOf: the-name`: links a post and its translation, for readers and search engines.
- `written: "2013-01"`: the real date, when the one in the address is wrong.

#### Research Papers
Add a `paper` block to a post, and the page shows a box with its DOI, its citation and its other copies. Google Scholar and reference managers read the same facts from the page.

```yaml
paper:
  kind: article        # or report, course
  in: "The journal, the publisher of a report, or the course and university"
  volume: 2            # volume, issue, pages and issn: only for an article
  issue: 2
  pages: "57-69"
  issn: "2147-9879"
  doi: 10.5281/zenodo.1234567   # optional, without https://doi.org/
  url: https://example.com/the-published-page   # optional
  pdf: https://example.com/the-published.pdf    # optional
  copies:              # optional
    - label: Academia.edu
      url: https://www.academia.edu/1/The_Paper
```

A DOI never changes. Write it only after the work is published there, and open `https://doi.org/` with it once. In the list of references, end a work with its DOI link where it has one.

#### Share Links
Every public post has a share button under its title and another after its text. Their list is `blog.shareTo` in `content/site.yaml`. To add or remove a platform, change only that list. LinkedIn and Facebook read the title, text and picture from the page, so give an important post its own `image`, best at 1200 x 630. Personal and unlisted posts have no share button.

#### Blog Languages
`/blog` is in English and shows English posts first. `/blog/turkce/` is the Turkish home. A post has one language and its own address. Write in the language the text wants, and translate only what deserves it. Each language has a feed: `/rss-en.xml` and `/rss-tr.xml`.

#### Checking Links
Run `npm run check-links` once a month. It lists dead links, moved links, and addresses that may have been sold. It changes nothing. For a dead link, use a copy from `web.archive.org`; for an unsafe one, keep the words and remove the link.

#### Telling Search Engines
After publishing, run `npm run indexnow`, or only the new pages: `npm run indexnow -- /2027/01/15/my-new-post/`. It tells Bing, Yandex and others at once. Google reads the sitemap by itself; for something important, use "Request indexing" in Search Console.

Never rename an old post. If you must, add its earlier address to `oldNames` in the post, and it keeps working.

#### Old Addresses
The build writes `dist/redirects.map` with every earlier post name and the `blog.redirects` from `content/site.yaml`. Nginx reads it. The rules are in `docs/coolify-nginx.conf`, a copy of the custom Nginx configuration in Coolify. Test a change before pasting it there, because a mistake stops the site:

```bash
npm run build && docker run --rm -v $PWD/dist:/usr/share/nginx/html:ro -v $PWD/docs/coolify-nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine nginx -t
```

#### Opening the Development Server on a Phone
`npm run dev` answers only on this computer, because a development server is not safe on a shared network. On your own network, use `npm run dev -- --host` and stop it afterwards.

To add a new kind of field, add it to `content/schema.ts` and render it in the component.

#### Styling Changes
1. For global styles, edit `src/index.css`.
2. For component-specific styles, modify the Tailwind classes directly in the component's JSX.
3. All colors are at the top of `src/index.css`, once for dark and once for light. Each page has three: `--consult` (lines and icons), `--consult-text` (text) and `--consult-on` (letters on top of it). Change both modes, then run `npm test`: it checks that everything stays readable. Never write a color in a component.
4. Define new CSS variables in `src/index.css` if needed.

#### Animation Adjustments
1. Hover effects, transitions and the page fade are in `src/index.css`.
2. The hex background and the ASCII scenes are in `src/components/terminal/AsciiArt.tsx`.
3. The typing effect in the top bar is in `src/components/TerminalDashboard.tsx`.

#### Dependency Management
1. To add a new dependency:
   ```bash
   npm install <package>
   # For dev dependencies:
   npm install -D <package>
   ```
2. To update dependencies:
   ```bash
   npm update
   # Or check for outdated packages:
   npm outdated
   ```
3. After updating, run `npm run lint` to ensure TypeScript compatibility.

### Troubleshooting

#### Port Already in Use
If `npm run dev` fails because port 3003 is in use:
- Change the port in `package.json` dev script: `"dev": "vite --port=3004 --host=0.0.0.0"`
- Or kill the process using the port: `lsof -ti:3003 | xargs kill`

#### TypeScript Errors
Run `npm run lint` to see TypeScript errors. Common issues:
- Missing type definitions: install `@types/<package>` if needed.
- Incorrect data shapes: ensure `content/schema.ts` matches how components use `CONTENT`.

#### Build Failures
Check the error output from `npm run build`. Common causes:
- Missing dependencies: run `npm install`.
- Syntax errors: fix the reported issues.
- Environment variables: ensure required `.env` variables are set.

### Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`.
3. Make your changes.
4. Ensure `npm run lint` passes.
5. Commit your changes: `git commit -m "Add: description of changes"`
6. Push to your fork: `git push origin feature/your-feature-name`.
7. Open a pull request.

Please follow the coding conventions outlined in `AGENTS.md`.

### Useful Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install project dependencies |
| `npm run dev` | Start development server on port 3003 |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run TypeScript type checker |
| `npm run clean` | Remove `dist/` and `server.js` |

### Environment Variables

Create a `.env` file in the root directory (not committed) with:
```
# GEMINI_API_KEY: Required for Gemini AI API calls
GEMINI_API_KEY="your-api-key"
# APP_URL: The URL where this applet is hosted
APP_URL="https://your-app-url.com"
```
Access environment variables via `import.meta.env` (Vite) or `dotenv` when implemented.

Currently, no environment variables are used in the source code, but `dotenv` is included as a dependency for future use.