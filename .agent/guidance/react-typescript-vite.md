# React/TypeScript/Vite Agent Guidance

## Core Principles

1. **Type Safety First**: All component props, state, and data structures MUST have TypeScript interfaces defined in `src/types.ts`. Never use `any` or `unknown` without explicit justification and type guards.

2. **Component Isolation**: Each component should be self-contained with clear props interfaces. Avoid prop drilling—use context only when multiple levels need the same data.

3. **Immutable State Updates**: Always use functional state updates (`setFoo(prev => ...)`). Never mutate state directly or rely on referential equality for derived state.

4. **Single Source of Truth**: All content data resides in `src/data.ts`. Never hardcode content in components; update `src/data.ts` and types in `src/types.ts` when content changes.

## Styling Guidelines

1. **Tailwind-First**: Use Tailwind utility classes before custom CSS. Only add custom CSS in `src/index.css` for global styles or CSS variables.

2. **No Inline Styles**: Avoid inline `style={...}` props. Use Tailwind classes or CSS-in-JS via Framer Motion's `style` prop for dynamic values.

3. **Responsive Design**: Always use responsive prefixes (`md:`, `lg:`) for layout changes. Never hardcode fixed widths/heights.

## Component Patterns

1. **Functional Components**: All components must be functional with hooks. Avoid class components.

2. **Memoization**: Use `React.memo`, `useMemo`, and `useCallback` only when performance profiling indicates a need. Premature optimization creates cognitive load.

3. **Error Boundaries**: Wrap top-level components in `ErrorBoundary` components to catch rendering errors gracefully.

## Build & Development

1. **Pre-Commit Linting**: Always run `npm run lint` before committing. TypeScript errors are compilation errors, not warnings.

2. **Hot Module Replacement**: The dev server's HMR is disabled when `DISABLE_HMR=true` (AI Studio environment). Do not modify this behavior.

3. **Build Output**: Production builds must output to `dist/`. Never modify the build directory structure.

## Testing

1. **Component Tests**: Use React Testing Library for component tests. Test user interactions, not implementation details.

2. **Test Isolation**: Each test file should be independent. Use `beforeEach`/`afterEach` for setup/teardown.

3. **No Snapshot Tests**: Avoid Jest snapshots. Test behavior explicitly with `expect(...).toBeInTheDocument()`.

## File Organization

1. **Component Structure**: Keep components focused—max 200 lines per file. Extract sub-components into separate files if needed.

2. **Type Placement**: Related types should be in the same file or co-located with the component using them. Global types go in `src/types.ts`.

3. **Imports**: Use absolute imports (`@/components/...`). Group imports: external → internal → relative.

## Animation Guidelines

1. **Framer Motion**: Use `motion` components for layout animations. Avoid raw CSS animations for component-level transitions.

2. **Performance**: Use `layoutId` sparingly. Prefer `AnimatePresence` for conditional rendering instead of manual enter/exit classes.

3. **Typewriter Effect**: The typewriter effect in `Header.tsx` is a specific pattern. Do not replicate it in other components without understanding the animation logic.
