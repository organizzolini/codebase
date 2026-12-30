import { mkdirSync, symlinkSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

/** One project of the fixture, as its graph node holds it. */
export interface FixtureProject {
  readonly dependencies?: readonly string[];
  readonly files: Readonly<Record<string, string>>;
  /** Where it sits, `packages/` and its name by default. */
  readonly root?: string;
  readonly tags?: readonly string[];
}

/** The configuration a fixture workspace is measured with. */
export const FIXTURE_CONFIGURATION = "codependix.config.json";

/** A fixture's tsconfig, resolving nothing outside `src`: no dependency is parsed. */
const TSCONFIG = JSON.stringify({
  compilerOptions: { noLib: true, noResolve: true, target: "es2022" },
  include: ["src/**/*.ts"],
});

/** Links what a fixture's module files import, as an install would. */
export function linkPackages(root: string): void {
  const require = createRequire(import.meta.url);

  mkdirSync(path.join(root, "node_modules", "@nestjs"), { recursive: true });

  for (const name of ["@nestjs/common", "reflect-metadata"]) {
    // Neither package exports its manifest, so the folder is read off the path.
    const resolved = require.resolve(name);
    const folder = path.join("node_modules", name);

    symlinkSync(
      resolved.slice(0, resolved.lastIndexOf(folder) + folder.length),
      path.join(root, folder),
    );
  }
}

/** A module class declared without decorators, so no transform is needed. */
export function moduleSource(
  name: string,
  imports: Readonly<Record<string, string>> = {},
): string {
  return [
    'import { Module } from "@nestjs/common";',
    ...Object.entries(imports).map(
      ([imported, from]) => `import { ${imported} } from "${from}";`,
    ),
    `export class ${name} {}`,
    `Module({ imports: [${Object.keys(imports).join(", ")}] })(${name});`,
    "",
  ].join("\n");
}

/** Every file of a fixture workspace's projects, each in its folder. */
export function workspaceFiles(
  projects: Readonly<Record<string, FixtureProject>>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(projects).flatMap(([name, project]) =>
      Object.entries({
        "project.json": JSON.stringify({
          implicitDependencies: project.dependencies ?? [],
          name,
          tags: project.tags ?? [],
        }),
        ...(Object.keys(project.files).some((file) => file.endsWith(".ts"))
          ? { "tsconfig.json": TSCONFIG }
          : {}),
        ...project.files,
      }).map(([file, content]) => [
        path.posix.join(project.root ?? `packages/${name}`, file),
        content,
      ]),
    ),
  );
}

/** A workspace on disk holding the projects, with NestJS resolvable. */
export function writeWorkspace(
  projects: Readonly<Record<string, FixtureProject>>,
  files: Readonly<Record<string, string>> = {},
): string {
  const root = createTemporaryDirectory("codependix-measure-test");

  writeFileTree(root, {
    [FIXTURE_CONFIGURATION]: JSON.stringify({
      projectConfigurationPath: FIXTURE_CONFIGURATION,
      projectTsconfigPath: "tsconfig.json",
    }),
    "nx.json": "{}",
    ...workspaceFiles(projects),
    ...files,
  });
  linkPackages(root);

  return root;
}
