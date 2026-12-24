# SPEC.md

## System Overview

Thirdwave Dashboard is a single-page application (SPA) built with React 19, Vite, TypeScript, and Tailwind CSS. The application provides a terminal-inspired personal dashboard for showcasing bio, active projects, consulting services, partners, research, and links.

## Architecture

### High-Level Structure
- **Entry Point**: `src/main.tsx` renders the `<App />` component into the DOM root.
- **Root Component**: `src/App.tsx` sets up the application layout and routes (currently a single view).
- **Main Dashboard**: `src/components/TerminalDashboard.tsx` serves as the primary container for all dashboard content and tab navigation.
- **Component Hierarchy**:
  - `TerminalDashboard` manages tab state and renders:
    - `Header` (title bar with typewriter effect)
    - `MainContent` (tab content renderer)
    - `Footer` (system status and link bar)
    - `LeftSidebar` (navigation sidebar)
  - Individual tab panels are rendered via `MainContent` based on the active tab.

### State Management
- **Local React State**: The application uses React's `useState` hook for managing UI state:
  - Active tab selection
  - Hover states for interactive elements
  - Form/input states (if any)
- **No External State Management**: State is localized to components; no Redux, Context API, or external stores are used.

### Data Layer
- **Content File**: All content is in `content/site.yaml`.
- **Validation and Types**: `content/schema.ts` checks the file at build time and provides the `SiteContent` type.
- **Data Flow**: `content/plugin.ts` loads the file, `src/data.ts` exports it as `CONTENT`, and components render it.

### Styling and Theming
- **Tailwind CSS**: Utility-first CSS framework (v4) for responsive design.
- **Global Styles**: `src/index.css` includes Tailwind directives and custom CSS variables.
- **Dynamic Theming**: Accent colors change per tab using CSS variables updated via JavaScript in `TerminalDashboard.tsx`.
- **Theme Utility**: `src/components/terminal/ThemeUtils.ts` provides `getAccentForTab` function to map tabs to accent colors.

### Animations
- **CSS**: hover effects, transitions and the page fade
- **`AsciiArt.tsx`**: the hex background and one drawn scene per page

### Icons
- **Lucide React**: Consistent icon set used throughout the application.

## Public Interface

### Entry Point
The application is bootstrapped via `src/main.tsx`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
```

### Build Output
- **Development**: `npm run dev` serves the application at `http://localhost:3003`
- **Production**: `npm run build` outputs optimized assets to `dist/`
- **Preview**: `npm run preview` serves the production build locally

### Environment Variables
- Handled via `dotenv` (dependency) but not currently used in source code.
- Configured in `.env` (not committed; example in `.env.example` with `GEMINI_API_KEY` and `APP_URL` for future AI Studio integration).
## Dependencies

### Production
- `react`, `react-dom`: Core React libraries
- `vite`: Build tool and development server
- `@vitejs/plugin-react`: Vite plugin for React
- `@tailwindcss/vite`: Tailwind CSS integration for Vite
- `tailwindcss`: Utility-first CSS framework
- `@google/genai`: Google AI API client (currently unused)
- `express`: Web framework (currently unused)
- `dotenv`: Environment variable loading
- `motion`: Framer Motion for animations
- `lucide-react`: Icon library

### Development
- `@types/node`, `@types/express`: TypeScript definitions
- `typescript`: TypeScript compiler
- `tsx`: TypeScript execution
- `esbuild`: JavaScript bundler
- `autoprefixer`: CSS vendor prefixing

## Configuration Files

### `vite.config.ts`
Configures Vite with React and Tailwind plugins, sets server port to 3003, and alias `@` to project root.

### `tsconfig.json`
TypeScript configuration with strict mode enabled, module resolution set to `bundler`, and JSX handling for React.

### `package.json`
Defines project metadata, dependencies, and npm scripts:
- `dev`: Start Vite development server
- `build`: Build production bundle
- `preview`: Serve production build
- `lint`: Run TypeScript type check (`tsc --noEmit`)
- `clean`: Remove build artifacts

## Data Models
Defined in `content/schema.ts`; see `docs/DATA.md`.

## Component Contracts

### TerminalDashboard.tsx
**Props**: None  
**State**: 
- `activeTab`: string (current tab identifier)
- `hoverStates`: Record<string, boolean> (hover states for nav items)
**Effects**: 
- Updates CSS variables for accent color on tab change
- Sets up keyboard shortcuts for tab navigation
**Renders**: 
- Header, MainContent, Footer, LeftSidebar

### Header.tsx
**Props**: `typewriterText`: string  
**State**: Internal animation state for typewriter effect  
**Renders**: Animated title with motion variants

### MainContent.tsx
**Props**: `activeTab`: string  
**Renders**: Tab-specific content based on `activeTab` prop using `CONTENT` from `src/data.ts`

### LeftSidebar.tsx
**Props**: `activeTab`: string, `onTabChange`: (tab: string) => void, `hoverStates`: Record<string, boolean>, `setHoverStates`: Dispatch<SetStateAction<Record<string, boolean>>>  
**Renders**: Navigation menu items with hover and active states

### Footer.tsx
**Props**: None  
**Renders**: System status info and additional links

## Security Considerations
- No user authentication or authorization currently implemented
- Data is static and stored client-side
- External links open in new tabs with `rel="noopener noreferrer"`

## Performance Characteristics
- Bundle size optimized via Vite rollup
- Lazy loading not currently implemented (small application)
- CSS scoped via Tailwind utility classes
- Animations use hardware-accelerated properties where possible

## Extension Points
- **New Tabs**: Add tab identifier to `TerminalDashboard` state, update `getAccentForTab`, add case in `MainContent` switch
- **Data Updates**: Edit `content/site.yaml`; update `content/schema.ts` when a field changes
- **Styling Changes**: Adjust Tailwind classes or CSS variables in `src/index.css` or individual components
- **Animation Tweaks**: Modify Framer Motion props in relevant components
