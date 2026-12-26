# Tasks

## 1. Move the type check

- [x] 1.1 Add `@typescript/native` (`npm:typescript@^7.1.2`) and `@sveltejs/ts-content-mapper`, and update the `build`, `typecheck`, and `typecheck:svelte` scripts; verify that `tsc --version` prints 7.1.2, that `typescript` still resolves to 6.0.3, and that no other package changes version in `bun.lock`.
- [x] 1.2 Register the content mapper for `src` in `tsconfig.json`, and remove the unused type re-export in `progress.svelte` and the unneeded `@ts-expect-error` in `vite.config.ts`; verify that `bun run typecheck` reports 0 errors and the same 20 warnings as before.

## 2. Integration checks

- [x] 2.1 Add deliberate mistakes in a throwaway copy; verify that TypeScript 7 reports the same errors as TypeScript 6.
- [x] 2.2 Run `bunx vitest run`, `bun run lint`, `bun run build`, and `openspec validate upgrade-typescript-7 --strict`; verify that all pass and that the built JavaScript differs only in the embedded `package.json`.
- [x] 2.3 Run `bun audit`; verify that there are no more than the current 34 findings.

## Workflow follow-up

- Archive the change and commit it with its files.
