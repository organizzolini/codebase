import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { z } from "zod";

import type { UserConfig } from "vite";

/** Options for creating a shared Vite library build configuration. */
export interface ViteLibraryConfigOptions {
  /**
   * Additional packages to inline into the bundle instead of externalizing.
   * `@codebase/observability` is always inlined.
   */
  readonly bundledPackages?: readonly string[];
  /**
   * Entry points for the library. Defaults to `{ "src/index": "src/index.ts" }`.
   */
  readonly entry?: Record<string, string> | string;
  /**
   * Optional custom external filter or list of external package names.
   */
  readonly external?: ((id: string) => boolean) | readonly (RegExp | string)[];
  /**
   * The directory of the package being built.
   */
  readonly packageDirectory: string;
  /**
   * Path to the tsconfig file used for type generation.
   * Defaults to `configuration/tsconfig.build.json` in the package directory.
   */
  readonly tsconfigPath?: string;
}

/** What a bundled package's manifest must say. */
const bundledManifestSchema = z.object({
  publishConfig: z.object({ types: z.string() }),
});

/** Where a workspace package's build writes its declarations. */
function builtDeclarations(packageDirectory: string, name: string): string {
  const manifestPath = createRequire(
    path.join(packageDirectory, "package.json"),
  ).resolve(`${name}/package.json`);
  const manifest = bundledManifestSchema.safeParse(
    JSON.parse(readFileSync(manifestPath, "utf8")),
  );

  if (!manifest.success) {
    throw new Error(
      `Bundled package "${name}" declares no \`publishConfig.types\`, where its build writes its declarations.`,
    );
  }

  return path.resolve(
    path.dirname(manifestPath),
    manifest.data.publishConfig.types,
  );
}

/**
 * Creates the shared Vite library build for publishable packages. Emits ESM into each
 * project's `dist/`, and bundles declarations with API Extractor.
 */
export function createViteLibraryConfig(
  options: ViteLibraryConfigOptions,
): UserConfig {
  const {
    bundledPackages = [],
    entry = {
      "src/index": path.resolve(options.packageDirectory, "src/index.ts"),
    },
    external,
    packageDirectory,
    tsconfigPath = path.resolve(
      packageDirectory,
      "configuration",
      "tsconfig.build.json",
    ),
  } = options;

  const inlinedPackages = new Set([
    "@codebase/observability",
    "@oxc-project/runtime",
    ...bundledPackages,
  ]);

  const resolvedEntry =
    typeof entry === "string"
      ? { "src/index": path.resolve(packageDirectory, entry) }
      : entry;

  // API Extractor cannot read TypeScript sources, which workspace exports name.
  const paths = Object.fromEntries(
    bundledPackages.map((name) => [
      name,
      [builtDeclarations(packageDirectory, name)],
    ]),
  );

  return defineConfig({
    build: {
      emptyOutDir: true,
      lib: {
        entry: resolvedEntry,
        fileName: (_format, entryName) => `${entryName}.js`,
        formats: ["es"],
      },
      outDir: "dist",
      reportCompressedSize: true,
      rollupOptions: {
        external: (id) => {
          if (typeof external === "function") {
            return external(id);
          }
          if (Array.isArray(external)) {
            return external.some((pattern: RegExp | string) =>
              typeof pattern === "string" ? pattern === id : pattern.test(id),
            );
          }
          if (id.startsWith(".") || id.startsWith("/") || path.isAbsolute(id)) {
            return false;
          }
          if (
            id.startsWith("@oxc-project/runtime") ||
            id.startsWith("@swc/helpers") ||
            id.startsWith("tslib")
          ) {
            return false;
          }
          for (const inlinedPackage of inlinedPackages) {
            if (id === inlinedPackage || id.startsWith(`${inlinedPackage}/`)) {
              return false;
            }
          }
          return true;
        },
        output: {
          // NestJS logger contexts and error names read a class's `.name`, which
          // bundling and minification would otherwise rename or mangle.
          keepNames: true,
        },
      },
    },
    plugins: [
      dts({
        bundleTypes: {
          bundledPackages: [...inlinedPackages],
          extractorConfig: {
            compiler: { overrideTsconfig: { compilerOptions: { paths } } },
          },
        },
        entryRoot: "src",
        tsconfigPath,
      }),
    ],
    resolve: {
      tsconfigPaths: true,
    },
    root: packageDirectory,
  });
}
