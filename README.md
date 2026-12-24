# Thirdwave Dashboard

A high-performance, terminal-inspired personal dashboard and consulting platform built with React, Tailwind CSS, and Vite. Hosted at [bparlan.com](https://bparlan.com) via Coolify.

## Project Structure

```
content/
├── site.yaml                  # All page content: edit this file
├── schema.ts                  # Content rules and types
└── plugin.ts                  # Loads and checks site.yaml at build time
src/
├── components/
│   ├── TerminalDashboard.tsx  # Main dashboard container
│   └── terminal/
│       ├── Header.tsx         # Title bar with typewriter effect
│       ├── Footer.tsx         # System status and link bar
│       ├── MainContent.tsx      # Tab content renderer
│       ├── ThemeUtils.ts      # Dynamic accent color utilities
│       └── panels/
│           └── LeftSidebar.tsx  # Navigation sidebar
├── data.ts                    # Exports the content to components
└── index.css                 # Global styles and fonts
```

## Development

```bash
npm install          # Install dependencies
npm run dev          # Start dev server on port 3003
npm run build        # Build for production (outputs to dist/)
npm run preview      # Preview production build
npm test             # Run tests
npm run lint         # Type-check with TypeScript
```

## Updating Content

Edit `content/site.yaml`, check it with `npm run build`, then commit and push to `main`.

## Deployment

This project deploys automatically via Coolify when pushing to the `main` branch.

**Build settings in Coolify:**
- Build Command: `npm ci && npm run build`
- Output Directory: `dist/`

## Design Principles

- **Typography**: `JetBrains Mono` everywhere, served from this site
- **Styling**: Tailwind-based responsive design with border-centric terminal aesthetic
- **Navigation**: 9 pages, each with its own address and prerendered HTML
- **Theme**: Dynamic accent colors per section with glow effects via CSS variables

## License

Copyright (C) 2026 Barış Parlan. The code is licensed under the [GNU Affero General Public License v3.0](LICENSE). The texts in `content/site.yaml`, the blog posts in `content/blog` and the images are not covered by it.
