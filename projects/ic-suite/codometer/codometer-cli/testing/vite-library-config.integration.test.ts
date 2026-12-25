import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { build, loadConfigFromFile } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import viteConfiguration from "../configuration/vite.config.ts";

import type { LibraryOptions, UserConfig } from "vite";

/** Library sources by path, with one shared class name. */
const FIXTURE_FILES: Readonly<Record<string, string>> = {
  "src/index.ts": [
    'import { otherContext } from "./other";',
    "",
    "class ContextService {",
    "  context(): string {",
    "    return ContextService.name;",
    "  }",
    "}",
    "",
    "function namedFunction(): string {",
    "  return namedFunction.name;",
    "}",
    "",
    "export class ExportedService {}",
    "",
    "export function contexts(): string[] {",
    "  return [new ContextService().context(), namedFunction(), otherContext()];",
    "}",
    "",
  ].join("\n"),
  "src/other.ts": [
    "class ContextService {",
    "  context(): string {",
    "    return ContextService.name;",
    "  }",
    "}",
    "",
    "export function otherContext(): string {",
    "  return new ContextService().context();",
    "}",
    "",
  ].join("\n"),
};

/** The builder every published package's Vite configuration calls. */
const LIBRARY_CONFIGURATION = path.resolve(
  import.meta.dirname,
  "../../../../../configuration/typescript/vite.library.config.ts",
);

/** The shape of the fixture's built entry, once imported. */
interface FixtureBundle {
  readonly contexts: () => readonly string[];
  readonly ExportedService: new () => object;
}

/**
 * Builds the fixture with this package's Vite configuration. The plugins are left out, since declaration bundling needs a tsconfig the fixture lacks.
 */
async function buildFixture(fixtureDirectory: string): Promise<FixtureBundle> {
  const outputDirectory = path.join(fixtureDirectory, "dist");
  await build({
    ...viteConfiguration,
    build: {
      ...viteConfiguration.build,
      lib: {
        ...readLibraryOptions(viteConfiguration),
        entry: { "src/index": path.join(fixtureDirectory, "src", "index.ts") },
      },
      outDir: outputDirectory,
    },
    configFile: false,
    logLevel: "error",
    plugins: [],
    root: fixtureDirectory,
  });
  const entryUrl = pathToFileURL(path.join(outputDirectory, "src", "index.js"));
  return (await import(entryUrl.href)) as FixtureBundle;
}

/**
 * Reads the library options this package publishes with.
 *
 * @param configuration - The package's Vite configuration.
 * @returns Its `build.lib` options.
 */
function readLibraryOptions(configuration: UserConfig): LibraryOptions {
  const libraryOptions = configuration.build?.lib;
  if (!libraryOptions) {
    throw new Error("vite.config.ts no longer builds a library");
  }
  return libraryOptions;
}

describe("the published library build", () => {
  const readTemporaryDirectory = useTemporaryDirectory("vite-library-config");
  let bundle: FixtureBundle;

  beforeAll(async () => {
    const fixtureDirectory = readTemporaryDirectory();
    for (const [relativePath, contents] of Object.entries(FIXTURE_FILES)) {
      const absolutePath = path.join(fixtureDirectory, relativePath);
      mkdirSync(path.dirname(absolutePath), { recursive: true });
      writeFileSync(absolutePath, contents);
    }
    bundle = await buildFixture(fixtureDirectory);
  }, 120_000);

  it("names a bundled package that publishes no types", async () => {
    expect.hasAssertions();

    const packageDirectory = readTemporaryDirectory();
    const manifest = path.join(
      packageDirectory,
      "node_modules/untyped/package.json",
    );
    mkdirSync(path.dirname(manifest), { recursive: true });
    writeFileSync(manifest, JSON.stringify({ name: "untyped" }));
    const configuration = path.join(packageDirectory, "vite.config.mts");
    writeFileSync(
      configuration,
      [
        `import { createViteLibraryConfig } from ${JSON.stringify(LIBRARY_CONFIGURATION)};`,
        `export default createViteLibraryConfig({ bundledPackages: ["untyped"], packageDirectory: ${JSON.stringify(packageDirectory)} });`,
      ].join("\n"),
    );

    await expect(
      loadConfigFromFile(
        { command: "build", mode: "production" },
        configuration,
        packageDirectory,
        "silent",
      ),
    ).rejects.toThrow(
      'Bundled package "untyped" declares no `publishConfig.types`',
    );
  });

  it("keeps the name of an exported class", () => {
    expect(bundle.ExportedService.name).toBe("ExportedService");
  });

  it("keeps class and function names a logger context is read from", () => {
    expect(bundle.contexts()).toStrictEqual([
      "ContextService",
      "namedFunction",
      "ContextService",
    ]);
  });
});
