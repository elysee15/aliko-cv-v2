import { defineConfig } from "vitest/config";

// tsconfig garde `jsx: preserve` pour Next ; les tests compilent eux-mêmes le JSX.
export default defineConfig({
  esbuild: { jsx: "automatic" },
});
