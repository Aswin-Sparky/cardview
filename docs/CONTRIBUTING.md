# Contributing to Cardview 2.0

Thank you for contributing!

## Development Workflow

```bash
npm install
npm run dev        # Start local server with watch mode
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm run test       # Run Vitest unit & integration suite
npm run build      # Build ESM, CJS, .d.ts, and standalone server
```

## Adding Features

- **New theme:** Add a `defineTheme({...})` entry to the appropriate file under `src/themes/families/` and add tests.
- **New layout:** Add a `LayoutDefinition` to `src/layouts/builders.ts` using native SVG primitives (no `<foreignObject>`).
- **New pattern:** Add a `PatternDef` to `src/backgrounds/patterns.ts`.
- **New animation:** Add metadata to `src/animations/presets.ts` and its scoped CSS/SVG compiler branch in `src/animations/engine.ts`.
- **New social icon:** Add the platform to `src/icons/registry.ts`, `src/types/config.ts`, and `src/validation/schema.ts`.

Run `npm run check` before opening a pull request.
