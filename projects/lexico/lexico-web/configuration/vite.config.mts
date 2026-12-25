import { createReadStream, existsSync } from "node:fs";
import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { lexicoApiUrlSchema } from "../src/lexico-web.constants.ts";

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
        lexicoApiUrlSchema.parse(env["VITE_LEXICO_API_URL"]);
      },
      name: "lexico-api-url",
    },
    // `vite preview` answers as the static site does: every path but a file gets the
    // shell, never the server build. The build's prerender, with no shell yet, gets through.
    {
      configurePreviewServer:
        ({ config, middlewares }) =>
        () => {
          const shell = path.resolve(
            config.root,
            config.environments["client"]?.build.outDir ?? "",
            "index.html",
          );

          middlewares.use((_request, response, next) => {
            if (!existsSync(shell)) {
              next();
              return;
            }

            response.setHeader("content-type", "text/html");
            createReadStream(shell).pipe(response);
          });
        },
      name: "static-preview",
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
