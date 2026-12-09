import { readdirSync } from "node:fs";
import type { Linter } from "eslint";
import { defineConfig } from "eslint/config";

import { baseConfig, restrictEnvAccess } from "@aliko/eslint-config/base";
import { nextjsConfig } from "@aliko/eslint-config/nextjs";
import { reactConfig } from "@aliko/eslint-config/react";

/**
 * Vertical Slice Architecture boundaries — see apps/nextjs/AGENTS.md.
 * ESLint keeps one `no-restricted-imports` config per file (no merge), so every
 * block below repeats the env restriction from `restrictEnvAccess`.
 */
const envPath = {
  name: "process",
  importNames: ["env"],
  message:
    "Use `import { env } from '~/env'` instead to ensure validated types.",
};

interface Pattern {
  group?: string[];
  regex?: string;
  importNames?: string[];
  message: string;
}
interface Path {
  name: string;
  importNames?: string[];
  message: string;
}

const deepSliceImport: Pattern = {
  group: ["~/features/*/**"],
  message:
    "VSA: import another slice through its public API only (`~/features/<slice>`), never its internals.",
};

const restrict = (
  patterns: Pattern[],
  paths: Path[] = [],
): Linter.RulesRecord => ({
  "no-restricted-imports": ["error", { paths: [envPath, ...paths], patterns }],
});

const slices = readdirSync(new URL("./src/features", import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const leaveSlice: Pattern = {
  regex: "^\\.\\./\\.\\./",
  message:
    "VSA: a relative import may not leave its slice. Go through `~/features/<slice>`.",
};

/** Extra rules per layer folder of a slice; `""` is everything else (index.ts…). */
const layers: Record<string, { patterns: Pattern[]; paths: Path[] }> = {
  "": { patterns: [], paths: [] },
  // Components render. Data access, mutations, forms and navigation live in hooks/.
  components: {
    patterns: [
      {
        group: ["../models/store"],
        message:
          "VSA: components never touch storage. Read and write it in a hook (../hooks/use-*).",
      },
    ],
    paths: [
      {
        name: "@tanstack/react-db",
        message:
          "VSA: queries and mutations belong in a custom hook (../hooks/use-*).",
      },
      {
        name: "@tanstack/react-form",
        importNames: ["useForm"],
        message:
          "VSA: build the form (submit logic) in a custom hook and return it.",
      },
      {
        name: "~/shared/auth/client",
        message:
          "VSA: call the auth client from a custom hook, not a component.",
      },
      {
        name: "~/shared/trpc/react",
        importNames: ["useTRPC"],
        message: "VSA: tRPC queries and mutations belong in a custom hook.",
      },
      {
        name: "next/navigation",
        importNames: ["useRouter"],
        message:
          "VSA: programmatic navigation is flow logic; do it in a hook. Use <Link> for plain links.",
      },
    ],
  },
  hooks: {
    patterns: [
      {
        group: ["../components/*"],
        message: "VSA: hooks never import components.",
      },
    ],
    paths: [],
  },
  // Types, constants, domain state (storage definitions, samples).
  models: {
    patterns: [
      {
        group: ["../components/*", "../hooks/*"],
        message:
          "VSA: models hold types, constants and state: no components, no hooks.",
      },
    ],
    paths: [],
  },
  // Pure functions, tested beside them.
  utils: {
    patterns: [
      {
        group: ["../components/*", "../hooks/*"],
        message: "VSA: utils are pure functions: no components, no hooks.",
      },
    ],
    paths: [],
  },
};

const sliceRules = slices.flatMap((slice) =>
  Object.entries(layers).map(([layer, extra]) => ({
    files: [`src/features/${slice}/${layer ? `${layer}/` : ""}**/*.{ts,tsx}`],
    rules: restrict(
      [
        deepSliceImport,
        leaveSlice,
        {
          group: [`~/features/${slice}`],
          message:
            "VSA: inside a slice, use relative imports, not the slice's own public API.",
        },
        ...extra.patterns,
      ],
      extra.paths,
    ),
  })),
);

export default defineConfig(
  {
    ignores: [".next/**"],
  },
  baseConfig,
  reactConfig,
  nextjsConfig,
  restrictEnvAccess,
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: restrict([
      deepSliceImport,
      {
        regex: "^\\.\\.?/",
        message:
          "VSA: src/app is routing only. Put the code in a slice (`~/features/<slice>`) and import its public API.",
      },
    ]),
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: restrict([
      {
        group: ["~/features", "~/features/**"],
        message: "VSA: shared code may not depend on a feature slice.",
      },
    ]),
  },
  ...sliceRules,
);
