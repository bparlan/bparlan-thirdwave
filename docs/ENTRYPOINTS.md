# ENTRYPOINTS.md

## Application Entry
- **`src/main.tsx`**: The primary entry point for the React application. It initializes React and renders the `<App />` component.

## Build/Dev Tasks (from package.json)
- **`npm run dev`**: Starts the Vite development server on port 3000 (`vite --port=3000 --host=0.0.0.0`).
- **`npm run build`**: Runs the Vite production build.
- **`npm run preview`**: Previews the production build locally.
- **`npm run lint`**: Runs TypeScript type checking (`tsc --noEmit`).
