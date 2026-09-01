# bparlan-thirdwave

Thirdwave Dashboard - a high-performance, terminal-inspired personal dashboard and consulting platform.

## Repository Overview

This is a React 19 application built with Vite, TypeScript, and Tailwind CSS. The UI is designed to resemble a terminal dashboard with dynamic theming and animations.

### Source Structure
- `src/` - Main source code
  - `components/` - Reusable UI components
  - `data.ts` - Centralized content and social links
  - `types.ts` - TypeScript interface definitions
  - `index.css` - Global styles and fonts
  - `main.tsx` - Application entry point
  - `App.tsx` - Root application component

### Build and Test Commands
```bash
npm install          # Install dependencies
npm run dev          # Start development server on port 3003
npm run build        # Build for production (outputs to dist/)
npm run preview      # Preview production build
npm run lint         # Type-check with TypeScript (via tsc --noEmit)
```

### Coding Conventions
- Follow existing code style in the repository
- Use functional components with React hooks
- Tailwind CSS for styling (v4)
- Framer Motion (`motion`) for animations
- TypeScript strict mode enabled
- Centralize data in `src/data.ts` with types in `src/types.ts`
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
- `CHANGELOG.md` - Chronological record of changes

### Agent Guidance
When working on this repository:
1. Prefer existing patterns over introducing new abstractions
2. Keep components focused and composable
3. Update `src/data.ts` for content changes rather than hardcoding
4. Ensure TypeScript types are updated when modifying data structures
5. Use Tailwind utility classes consistently
6. Leverage Framer Motion for animations where appropriate
7. Follow YAGNI principles - implement only what is needed

### Local Agent Guidance
Stack-specific agent guidance is available in `.agent/guidance/react-typescript-vite.md`:
- React/TypeScript/Vite development patterns
- Component design principles
- Styling and animation guidelines
- Testing conventions