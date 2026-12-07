/// <reference types='vitest' />
import path from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { viteStaticCopy } from "vite-plugin-static-copy";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(() => ({
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    emptyOutDir: true,
    lib: {
      entry: "src/index.ts",
      fileName: "index",
      formats: ["es" as const],
      name: "presentation",
    },
    outDir: "dist",
    reportCompressedSize: true,
    rolldownOptions: {
      external: (id) =>
        !(
          id.startsWith(".") ||
          id.startsWith("/") ||
          path.isAbsolute(id) ||
          id.startsWith("@oxc-project/runtime") ||
          id.startsWith("@swc/helpers") ||
          id.startsWith("tslib")
        ),
    },
  },
  cacheDir: "../../node_modules/.vite/projects/common/presentation",
  css: {
    postcss: path.dirname(import.meta.filename),
  },
  plugins: [
    react(),
    tsconfigPaths(),
    viteStaticCopy({
      targets: [{ dest: ".", src: "*.md" }],
    }),
    dts({
      entryRoot: "src",
      pathsToAliases: false,
      tsconfigPath: path.join(import.meta.dirname, "tsconfig.json"),
    }),
  ],
  root: path.dirname(import.meta.dirname),
}));
