# AGENTS.md — apps/nextjs

Next.js App Router app. Repo-wide rules: `/AGENTS.md`.

## Commands

- Run: `bun run dev:next` from the root.
- Tests: `bun run test` in this workspace (Vitest, `*.test.ts(x)` beside the code).
- Lint: `bun run lint` enforces the slice boundaries below (`eslint.config.ts`). A lint error is never fixed with an `eslint-disable`.

## Architecture (VSA)

`src` follows Vertical Slice Architecture. Every change must respect it.

```
src/
  app/                 routing only: page/layout/error/route files, metadata, params → slice
  features/<slice>/    one folder per business feature (auth, app-shell, legal, studio…)
    index.ts           public API: the only file other code may import
    components/        rendering only
    hooks/             business logic: custom hooks (use-*.ts)
    models/            types, constants, domain state (TanStack DB collections, samples)
    utils/             pure functions, each with its *.test.ts beside it
  shared/              infrastructure used by several slices: auth client/server, trpc, brand, generic hooks
  env.ts
```

Example slice: `features/studio` — `hooks/use-editor.ts` reads `models/store.ts` and calls `utils/tree.ts`; `components/editor.tsx` calls the hook and renders.

## Rules

- **Business logic lives in custom hooks** (`hooks/use-*.ts`). Data reads and writes (TanStack DB collections, tRPC, `authClient`), form construction (`useForm` + `onSubmit`), mutations, toasts on success/failure, keyboard shortcuts and programmatic navigation (`useRouter`) all go in a hook. A component calls the hook and renders what it returns. Lint forbids `@tanstack/react-db`, `useForm`, `useRouter`, `useTRPC`, `~/shared/auth/client` and `../models/store` in `components/`.
- **What is not React leaves the hook.**
  - `models/`: types, constants, labels, storage definitions, sample data. A slice type shared with the server belongs in `@aliko/validators` instead.
  - `utils/`: pure functions (tree ops, history, render, error mapping), tested without React.
  - Neither imports hooks or components; hooks never import components. No `use-*.ts` outside `hooks/`.
- **Cross-slice imports go through the public API only**: `import { useSignOut } from "~/features/auth"`, never `~/features/auth/hooks/...` nor `../../auth/...`. Inside a slice, relative imports only, never the slice's own `~/features/<self>`. Export from `index.ts` only what other code uses.
- **`src/app` stays thin**: no `_components` folders, no relative imports, no logic beyond reading `params`/`searchParams` and composing a slice's exported component. Server data shaping (e.g. session → `AppUser`) goes in a slice server component such as `AppShell`.
- **`shared/` never imports a feature.** Code used by two slices that is not a feature (brand mark, `useMounted`) goes there; code that belongs to one feature but is needed by another is exported from that feature's `index.ts`.
- **New feature = new slice**: create `features/<name>/{components,hooks,models,utils}` (only the folders it needs) + `index.ts`; the lint config picks it up automatically.
- Naming: kebab-case files, PascalCase component exports.
