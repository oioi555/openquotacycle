# Design

## Context

`bun run build` and `bun run typecheck` run `tsc`, and `typecheck` also runs `svelte-check`. ESLint runs one Tailwind rule and uses `@typescript-eslint/parser` to read TypeScript. No repository code imports the compiler API.

Trials in throwaway copies compared TypeScript 6.0.3 and 7.1.2. With nine deliberate mistakes in two Svelte files and one `.ts` file, both reported the same errors at the same positions, and the same Svelte warnings.

## Goals / Non-Goals

**Goals:**

- TypeScript 7 catches the same mistakes as TypeScript 6.
- ESLint keeps working without a new parser.

**Non-Goals:**

- New TypeScript 7 language features or compiler options beyond what Svelte files need.

## Decisions

- **Keep `typescript` at 6 and add 7 as `@typescript/native`.** This is the layout that `svelte-check` and typescript-eslint document. Making `typescript` itself version 7 breaks the ESLint parser. Replacing the parser would add several Babel packages for one lint rule.
- **Do not use `@typescript/typescript6`.** Bun 1.3.9 resolves its inner `typescript` dependency back to the package itself, so the compiler API comes out empty and ESLint fails to start.
- **Limit the content mapper to `src`.** Without the limit, `tsc` also checks the Svelte sources inside `node_modules` and reports errors in `bits-ui` and `@lucide/svelte`. With the limit, it uses their type declarations.
- **Pass `--runExternalCode` to `tsc`.** TypeScript 7 requires this flag before it loads a content mapper.

## Risks / Trade-offs

- [Both TypeScript packages provide a `tsc` command] → Bun links the one from `@typescript/native`; three clean installs gave the same result. If version 6 were linked instead, `tsc` would stop on the unknown `--runExternalCode` flag, so the mistake cannot pass unnoticed.
- [`svelte-check` calls its TypeScript 7 support experimental] → The deliberate-mistake comparison covers scripts, markup, component props, and `.ts` files. All packages are development-only, so reverting the commit restores the old check.
- [Two compiler versions stay installed] → Remove version 6 when typescript-eslint can parse with TypeScript 7 alone (typescript-eslint issue 13457).
