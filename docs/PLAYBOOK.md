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
- `tests/content.test.ts` checks the content rules; `tests/TerminalDashboard.test.tsx` checks navigation, wallet copying, link search and the newsletter form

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

The menu is designed for 9 pages: 3 x 3 on phones, and filling the full height on desktop.

#### Updating Content
1. Edit `content/site.yaml`.
2. Preview with `npm run dev`; the page updates when you save.
3. Run `npm run build` to check it. Mistakes are listed with their line number.
4. Commit and push to `main`; Coolify rebuilds the site.

To add a new kind of field, add it to `content/schema.ts` and render it in the component.

#### Styling Changes
1. For global styles, edit `src/index.css`.
2. For component-specific styles, modify the Tailwind classes directly in the component's JSX.
3. To change the theme accent color, update the `getAccentForTab` function to return a different color variable.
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