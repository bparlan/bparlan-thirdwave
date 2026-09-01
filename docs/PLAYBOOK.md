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
- Run tests with: `npx vitest` (Vitest is not installed; install with `npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event`)
- Current test: `tests/TerminalDashboard.test.tsx` verifies tab navigation behavior

### Deployment

This project is configured to deploy automatically via Coolify when pushing to the `main` branch.

**Coolify Build Settings:**
- Build Command: `npm ci && npm run build`
- Output Directory: `dist/`

To deploy manually:
1. Push to the `main` branch (or configure your CI/CD to trigger on push).
2. Coolify will detect the push, run the build command, and serve the contents of `dist/`.

### Common Tasks

#### Adding a New Tab
1. Add a new tab identifier in `src/components/TerminalDashboard.tsx`:
   - Add to the `tabs` array (if exists) or directly in state initialization.
   - Update `getAccentForTab` function in `ThemeUtils.ts` or within `TerminalDashboard.tsx`.
   - Update `getTabIcon` function to return an appropriate icon for the new tab.
   - Add a case in the `MainContent` switch statement to render the tab's content.
2. Add navigation item in `LeftSidebar.tsx`:
   - Add a new `<li>` element with the tab's label and icon.
   - Ensure the `onTabChange` handler is called when clicked.
3. Update data in `src/data.ts` if the tab requires new content.
4. Ensure TypeScript types in `src/types.ts` cover any new data structures.

#### Updating Content
1. Edit the relevant array in `src/data.ts` (e.g., `SOCIAL_LINKS`, `ACTIVE_ENGAGEMENTS`).
2. If adding new data types, update `src/types.ts` with the appropriate interface.
3. Ensure components that use the data import the correct types.

#### Styling Changes
1. For global styles, edit `src/index.css`.
2. For component-specific styles, modify the Tailwind classes directly in the component's JSX.
3. To change the theme accent color, update the `getAccentForTab` function to return a different color variable.
4. Define new CSS variables in `src/index.css` if needed.

#### Animation Adjustments
1. Edit Framer Motion props in the relevant component (e.g., `Header.tsx` for typewriter effect).
2. Adjust animation duration, delay, or type as needed.
3. Refer to [Framer Motion documentation](https://www.framer.com/motion/) for available props.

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
- Incorrect data shapes: ensure data in `src/data.ts` matches interfaces in `src/types.ts`.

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