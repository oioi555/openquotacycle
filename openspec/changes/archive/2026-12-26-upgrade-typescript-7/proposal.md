# Proposal

## Why

The dependency refresh earlier today left TypeScript 7 out as a major upgrade. TypeScript 7.1.2 is stable and `svelte-check` 4.8.2 supports it, so type checking can move now. One tool still needs TypeScript 6: `@typescript-eslint/parser` 8.77 accepts only versions below 6.1 and uses the old compiler API to parse files.

## What Changes

- Check all TypeScript and Svelte code with TypeScript 7.1.2, installed as `@typescript/native`.
- Keep `typescript` 6.0.3 for the ESLint parser only.
- Add `@sveltejs/ts-content-mapper` and register it in `tsconfig.json`, so TypeScript 7 can read Svelte files.
- Remove two leftovers that the new check reports: an unused type re-export in `progress.svelte` and an unneeded `@ts-expect-error` in `vite.config.ts`.

Out of scope: other major upgrades (ESLint 10, Vitest 5, jsdom 31, jest-dom 8, `@types/node` 26).

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
<!-- none: development tooling only (skip_specs: true) -->

## Impact

- `package.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts`, and `src/svelte/components/ui/progress.svelte`.
- The application code in the build output stays the same.
- `bun run build` now also stops on type errors in Svelte files. Until now, `tsc` checked only `.ts` files.
- Contributors need to run `bun install` after pulling.
