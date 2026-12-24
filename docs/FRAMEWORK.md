# FRAMEWORK.md

## Tech Stack
- **Framework:** React 19
- **Build Tool:** Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS (v4)
- **Animation:** CSS, and drawn text in `AsciiArt.tsx`
- **Icons:** `lucide-react`

## Architecture
- **Single Page Application (SPA):** The application is rendered via `src/main.tsx` into a root DOM element.
- **Component Structure:** The UI is primarily driven by a single `TerminalDashboard` component which acts as the main shell.
- **State Management:** Local React state (`useState`) handles interactivity (tabs, searches, hover states).
- **Data Layer:** Content is strictly decoupled into `content/site.yaml`, checked by `content/schema.ts`.

## UI Patterns
- **Theming:** Dynamic accent colors based on tab selection, using a `getAccentForTab` utility.
- **Animations:** Typewriter effect and layout animations powered by `motion`.
- **Responsive Design:** Utilizes Tailwind CSS utility classes.

## Dependencies of Note
- `@google/genai`: Present in `package.json` but currently unused in the source components.
- `express`: Present in `package.json` (server functionality?) but no server code visible.
