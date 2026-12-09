import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import type { Alias } from "vite";
import tailwindcss from "@tailwindcss/vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * `@aliko/ui` n'est pas lié dans ses propres `node_modules` (pas d'auto-référence
 * Bun côté Vite) : les composants s'importent entre eux via le nom public du
 * paquet, donc on rejoue ici la carte des sous-chemins déclarés dans
 * `package.json#exports`.
 */
const selfAliases: Alias[] = [
  { find: /^@aliko\/ui$/, replacement: resolve(root, "src/index.ts") },
  { find: /^@aliko\/ui\/(.*)$/, replacement: resolve(root, "src/$1") },
];

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)", "../src/**/*.mdx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
  viteFinal: (viteConfig) => {
    const existing = viteConfig.resolve?.alias;
    const existingAliases: Alias[] = Array.isArray(existing)
      ? (existing as Alias[])
      : Object.entries(existing ?? {}).map(([find, replacement]) => ({
          find,
          replacement: String(replacement),
        }));

    return {
      ...viteConfig,
      plugins: [...(viteConfig.plugins ?? []), tailwindcss()],
      resolve: {
        ...viteConfig.resolve,
        alias: [...selfAliases, ...existingAliases],
      },
      // Le JSX des deux côtés passe par le runtime automatique : sans ça,
      // esbuild retombe sur `React.createElement` et les addons pré-bundlés
      // (addon-a11y) plantent avec « React is not defined ».
      esbuild: { ...viteConfig.esbuild, jsx: "automatic" },
      optimizeDeps: {
        ...viteConfig.optimizeDeps,
        esbuildOptions: {
          ...viteConfig.optimizeDeps?.esbuildOptions,
          jsx: "automatic",
        },
      },
    };
  },
};

export default config;
