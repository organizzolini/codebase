import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import * as z from "zod/mini";

// `lexicoApiUrlSchema`'s rule, which Node cannot load from `src/` beside its React imports.
const apiUrlSchema = z.optional(
  z.url({
    error: "VITE_LEXICO_API_URL must be an http or https address.",
    protocol: /^https?$/u,
  }),
);

export default defineConfig({
  build: {
    emptyOutDir: true,
    outDir: "dist",
    reportCompressedSize: true,
    rolldownOptions: {
      external: ["expo-sqlite"],
    },
  },
  css: {
    postcss: path.dirname(import.meta.filename),
  },
  dev: {
    sourcemap: {
      css: true,
    },
  },
  plugins: [
    // A bad address fails the build, rather than ship a site that cannot read.
    {
      configResolved: ({ env }) => {
        apiUrlSchema.parse(env["VITE_LEXICO_API_URL"]);
      },
      name: "lexico-api-url",
    },
    tailwindcss(),
    // The generated route tree lives under `src/`. Test files sit beside the
    // routes they test, so the route generator is told to skip them rather than
    // treat them as routes.

    // Skip test files beside the routes, so the route generator does not treat
    // them as routes.
    tanstackStart({
      router: {
        generatedRouteTree: "routeTree.gen.ts",
        routeFileIgnorePattern: String.raw`\.test\.`,
      },
      spa: {
        enabled: true,
        prerender: {
          outputPath: "/index.html",
        },
      },
    }),
    // The React plugin must come after the TanStack Start plugin.
    react(),
  ],
  // The build's prerender fetches the page from this server. An IPv4 literal keeps the address
  // it binds and the one it reports identical in a container, where `localhost` can differ.
  preview: {
    host: "127.0.0.1",
    port: 7797,
  },
  resolve: {
    alias: {
      "@": path.resolve(
        path.dirname(import.meta.dirname),
        "../../common/presentation/src",
      ),
    },
    tsconfigPaths: true,
  },
  root: path.dirname(import.meta.dirname),
  server: {
    host: "localhost",
    port: 7797,
  },
});
