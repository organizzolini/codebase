import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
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
  resolve: {
    // The vendored components import each other through `@/`.
    alias: {
      "@": path.resolve(
        path.dirname(import.meta.dirname),
        "../../common/presentation/src",
      ),
    },
    tsconfigPaths: true,
  },
  // The build's prerender fetches the page from this server. An IPv4 literal keeps the address
  // it binds and the one it reports identical in a container, where `localhost` can differ.
  preview: {
    host: "127.0.0.1",
    port: 4401,
  },
  root: path.dirname(import.meta.dirname),
  server: {
    port: 4401,
  },
});
