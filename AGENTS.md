# bparlan-thirdwave

Thirdwave Dashboard - a high-performance, terminal-inspired personal dashboard and consulting platform.

## Repository Overview

This is a React 19 application built with Vite, TypeScript, and Tailwind CSS. The UI is designed to resemble a terminal dashboard with dynamic theming and animations.

### Source Structure
- `content/` - Page content
  - `site.yaml` - Every word, link and address on the page (the only file to edit for content)
  - `schema.ts` - Validation rules and content types
  - `agents.ts` - Makes `llms.txt` and the plain-text pages for AI agents
  - `blog/` - The blog, one Markdown file per post (see `docs/PLAYBOOK.md`)
  - `blog.ts` - Checks the posts and makes their HTML, feed and redirect list
  - `plugin.ts` - Vite plugin that loads and checks `site.yaml` at build time
- `src/` - Main source code
  - `components/` - Reusable UI components
  - `blog/` - Blog pages, finished at build time without React in the browser
  - `data.ts` - Exports the content as `CONTENT` for components
  - `components/terminal/AsciiArt.tsx` - The hex background and one ASCII animation (`Scene`) per page
  - `comfort.ts` - A visitor's text size, motion, and light or dark choice
  - `index.css` - Global styles, fonts, all text sizes and the `accent-button` style
  - `main.tsx` - Application entry point
  - `App.tsx` - Root application component

### Build and Test Commands
```bash
npm install          # Install dependencies
npm run dev          # Start development server on port 3003
npm run build        # Build for production (outputs to dist/)
npm run preview      # Preview production build
npm test             # Run tests (Vitest)
npm run lint         # Type-check with TypeScript (via tsc --noEmit)
```

### Coding Conventions
- Follow existing code style in the repository
- Use functional components with React hooks
- Tailwind CSS for styling (v4)
- CSS for transitions, `AsciiArt.tsx` for drawn animations; no animation library
- TypeScript strict mode enabled
- Keep all content in `content/site.yaml`, with its rules and types in `content/schema.ts`
- Component files use `.tsx` extension

### Preferred Tool Patterns
- **Environment Manager**: Volta (for Node.js version management) — `.volta.toml` absent; runtime pinned by project setup
- **Fast Linter/Formatter**: Biome NOT installed; formatting handled by Prettier-free Tailwind utility classes
- **Pre-commit Framework**: Husky/lint-staged NOT installed; pre-commit gates run in cloud CI only
- **Type Checker**: TypeScript via `npm run lint` (`tsc --noEmit`)

### Documentation Layer
Canonical documentation is located in the `docs/` directory:
- `FRAMEWORK.md` - Architectural patterns and module organization
- `SPEC.md` - Current system specification and public interfaces
- `ROADMAP.md` - Planned and completed milestones
- `PLAYBOOK.md` - Operational procedures and common tasks
- `DATA.md` - Data models and schema definitions
- `MILESTONES.md` - Active and archived milestones
- `EXPERIENCES.md` - Meta-learning ledger of friction points and skill updates
- `AGENT_ACCESS.md` - How the site serves AI agents, and what to add later
- `CHANGELOG.md` - Chronological record of changes

### Agent Guidance
When working on this repository:
1. Prefer existing patterns over introducing new abstractions
2. Keep components focused and composable
3. Update `content/site.yaml` for content changes; never hardcode text, links or addresses in components
4. Update `content/schema.ts` when adding or changing a content field
5. Use Tailwind utility classes consistently
6. Keep animations small, and still when a visitor pauses motion
7. Follow YAGNI principles - implement only what is needed

### Local Agent Guidance
Stack-specific agent guidance is available in `.agent/guidance/react-typescript-vite.md`:
- React/TypeScript/Vite development patterns
- Component design principles
- Styling and animation guidelines
- Testing conventions