import {
  existsSync,
  mkdtempSync,
  realpathSync,
  symlinkSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  FileMovesService,
  ProjectMovesService,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { comparedRepository } from "../../../../../../../testing/branch-repository";
import {
  moduleSource,
  workspaceFiles,
} from "../../../../../../../testing/measured-workspace";
import { ComparisonService } from "../../comparison.service";

import { SIDE_PREFIX } from "./branch-comparison.constants";
import { BranchComparisonService } from "./branch-comparison.service";

import type { ComparedRepository } from "../../../../../../../testing/branch-repository";
import type { FixtureProject } from "../../../../../../../testing/measured-workspace";
import type { CodependixComparison } from "@codependix/interface";

/** Lines enough for git to follow a file through an edited import. */
const LINES = Array.from(
  { length: 8 },
  (_, line) => `export const line${String(line)} = ${String(line)};\n`,
).join("");

/** A library whose module and file the app below imports. */
const LIBRARY: FixtureProject = {
  files: {
    "src/first.ts": `import "./second";\n\n${LINES}`,
    "src/lib.module.ts": moduleSource("LibraryModule"),
    "src/second.ts": "export const second = 2;\n",
  },
  tags: ["framework:nestjs"],
};

/** An app depending on the library's project and module. */
const APP: FixtureProject = {
  dependencies: ["lib"],
  files: {
    "src/app.module.ts": moduleSource("AppModule", {
      LibraryModule: "../../lib/src/lib.module",
    }),
  },
  tags: ["framework:nestjs"],
};

const PROJECTS = { app: APP, lib: LIBRARY };

/** A repository whose branch commits what `change` does to it. */
async function changed(
  change: (repository: ComparedRepository) => void,
): Promise<CodependixComparison> {
  const repository = await comparedRepository(PROJECTS);
  change(repository);
  repository.git("add", "--all");
  repository.git("commit", "--allow-empty", "--message", "branch");

  return repository.compare({ head: "HEAD" });
}

/** A selection compared after the branch commits what `change` does. */
async function changedSelection(
  selection: { projects?: string; tags?: string },
  change: (repository: ComparedRepository) => void,
): Promise<CodependixComparison> {
  const repository = await comparedRepository(PROJECTS);
  change(repository);

  return repository.compare(selection);
}

/** A configuration on several lines, so git can follow it through an edit. */
function configurationOf(
  configurationPath: string,
  rootModule?: string,
  file?: string,
): string {
  return JSON.stringify(
    {
      projectConfigurationPath: configurationPath,
      projectTsconfigPath: "tsconfig.json",
      ...(rootModule === undefined
        ? {}
        : {
            nestjsModules: {
              rootModules: { app: { export: rootModule, file } },
            },
          }),
    },
    undefined,
    2,
  );
}

/** Every dependency and cycle a comparison lists, of any graph. */
function countChanges({ graphs }: CodependixComparison): number {
  return Object.values(graphs).reduce(
    (total, { created, cycles, deleted }) =>
      total +
      created.length +
      deleted.length +
      cycles.created.length +
      cycles.deleted.length +
      cycles.changed.length,
    0,
  );
}

/** Each case writes a repository and both its snapshots to disk. */
const REPOSITORY = { timeout: 30_000 };

describe(BranchComparisonService, REPOSITORY, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BranchComparisonService, {
      mocks: [
        ComparisonService,
        FileMovesService,
        ProjectMovesService,
        SidesService,
        SnapshotsService,
      ],
    });

    expect(instance).toBeInstanceOf(BranchComparisonService);
  });

  it("finds nothing comparing a commit with itself", async () => {
    const repository = await comparedRepository(PROJECTS);

    const comparison = await repository.compare({
      base: "HEAD",
      head: "HEAD",
    });

    expect(countChanges(comparison)).toBe(0);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("gives each side a heap that holds a whole workspace", async () => {
    const exchange = vi.spyOn(SidesService.prototype, "exchange");
    const repository = await comparedRepository(PROJECTS);

    await repository.compare({ base: "HEAD", head: "HEAD" });

    expect(exchange.mock.lastCall?.[0].nodeFlags).toStrictEqual([
      "--max-old-space-size=4096",
    ]);
  });

  it("starts each side with Nx pointed at its real folder alone", async () => {
    const exchange = vi.spyOn(SidesService.prototype, "exchange");
    const repository = await comparedRepository(PROJECTS);
    await repository.compare({ base: "HEAD", head: "HEAD" });
    const linked = path.join(
      mkdtempSync(path.join(tmpdir(), "codependix-link-")),
      "side",
    );
    symlinkSync(repository.root, linked);
    const root = realpathSync(repository.root);

    const environment = exchange.mock.lastCall?.[0].environmentFor?.(
      { directory: linked, paths: [] },
      {
        HOME: "/home",
        NX_TASK_TARGET_PROJECT: "app",
        NX_WORKSPACE_ROOT: "/checkout",
      },
    );

    expect(environment).toStrictEqual({
      HOME: "/home",
      NX_CACHE_DIRECTORY: path.join(root, ".nx/cache"),
      NX_DAEMON: "false",
      NX_WORKSPACE_DATA_DIRECTORY: path.join(root, ".nx/workspace-data"),
      NX_WORKSPACE_ROOT_PATH: root,
    });
  });

  it("reports the edges and cycle the working tree adds", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.write({
      "packages/lib/src/second.ts": 'import "./first";\n',
    });

    const { graphs } = await repository.compare();

    expect(graphs.fileImports.created).toStrictEqual([
      {
        source: { name: "packages/lib/src/second.ts", project: "lib" },
        target: { name: "packages/lib/src/first.ts", project: "lib" },
      },
    ]);
    expect(graphs.fileImports.cycles.created).toHaveLength(1);
  });

  it("shows nothing of moved files", async () => {
    const comparison = await changed(({ git, write }) => {
      git("mv", "packages/lib/src/second.ts", "packages/lib/src/third.ts");
      git("mv", "packages/lib/src/first.ts", "packages/lib/src/fourth.ts");
      write({
        "packages/lib/src/fourth.ts": `import "./third";\n\n${LINES}`,
      });
    });

    expect(countChanges(comparison)).toBe(0);
  });

  it("shows nothing of a moved project folder", async () => {
    const comparison = await changed(({ git, write }) => {
      git("mv", "packages/lib", "packages/library");
      write({
        "packages/app/src/app.module.ts": moduleSource("AppModule", {
          LibraryModule: "../../library/src/lib.module",
        }),
      });
    });

    expect(countChanges(comparison)).toBe(0);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("shows nothing of a renamed project", async () => {
    const comparison = await changed(({ write }) => {
      write({
        "packages/app/project.json": JSON.stringify({
          implicitDependencies: ["library"],
          name: "app",
          tags: ["framework:nestjs"],
        }),
        "packages/lib/project.json": JSON.stringify({
          implicitDependencies: [],
          name: "library",
          tags: ["framework:nestjs"],
        }),
      });
    });

    expect(countChanges(comparison)).toBe(0);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("keeps apart a deleted project and a new one with its boilerplate", async () => {
    const boilerplate = (name: string): Record<string, string> => ({
      [`packages/${name}/project.json`]: JSON.stringify(
        {
          implicitDependencies: ["lib"],
          name,
          sourceRoot: "source",
          tags: ["scope:shared"],
          targets: { build: {}, lint: {}, start: {} },
        },
        undefined,
        2,
      ),
      [`packages/${name}/src/${name}.ts`]: `export const ${name} = 1;\n`,
    });
    const repository = await comparedRepository(PROJECTS, {
      files: boilerplate("old"),
    });
    repository.remove("packages/old");
    repository.write(boilerplate("fresh"));

    for (const projects of [undefined, "old,fresh"]) {
      const { graphs, ...comparison } = await repository.compare({ projects });

      expect(comparison.projects).toStrictEqual({
        created: ["fresh"],
        deleted: ["old"],
      });
      expect(graphs.nxProjects.created).toHaveLength(1);
      expect(graphs.nxProjects.deleted).toHaveLength(1);
    }
  });

  it("follows by its name a project moved under a rewritten manifest", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.git("mv", "packages/lib", "packages/library");
    repository.write({
      "packages/library/project.json": JSON.stringify({
        description: "Nothing of the manifest before is left but its name.",
        implicitDependencies: [],
        name: "lib",
        tags: [],
        targets: { build: { command: "true" }, start: { command: "true" } },
      }),
    });

    const comparison = await repository.compare({ projects: "lib" });

    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
    expect(comparison.graphs.fileImports.created).toStrictEqual([]);
    expect(comparison.graphs.fileImports.deleted).toStrictEqual([]);
  });

  it("measures a project only one side holds on that side alone", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.write({
      "packages/tool/project.json": JSON.stringify({
        implicitDependencies: ["lib"],
        name: "tool",
        tags: [],
      }),
    });

    const comparison = await repository.compare({ projects: "tool" });

    expect(comparison.projects).toStrictEqual({
      created: ["tool"],
      deleted: [],
    });
    expect(comparison.graphs.nxProjects.created).toHaveLength(1);
  });

  it("selects a project only the base has", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.remove("packages/app");

    const comparison = await repository.compare({ projects: "app" });

    expect(comparison.projects).toStrictEqual({
      created: [],
      deleted: ["app"],
    });
    expect(comparison.graphs.nxProjects.deleted).toHaveLength(1);
  });

  it("covers on both sides a project tagged on only one", async () => {
    const comparison = await changedSelection(
      { tags: "scope:new" },
      ({ write }) => {
        write({
          "packages/lib/project.json": JSON.stringify({
            implicitDependencies: [],
            name: "lib",
            tags: ["framework:nestjs", "scope:new"],
          }),
        });
      },
    );

    expect(countChanges(comparison)).toBe(0);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("covers a moved folder's old path on the before side", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.git("mv", "packages/lib", "packages/library");

    const comparison = await repository.compare({
      projects: "packages/library",
    });

    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
    expect(comparison.graphs.fileImports.deleted).toStrictEqual([]);
  });

  it("selects a moved project by its old folder", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.git("mv", "packages/lib", "packages/library");

    // Only the base holds that folder, so only its match covers the new one.
    const comparison = await repository.compare({ projects: "packages/lib" });

    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("compares alone a new project in the folder another left", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.git("mv", "packages/lib", "packages/library");
    repository.write(
      workspaceFiles({ other: { ...LIBRARY, root: "packages/lib" } }),
    );

    const comparison = await repository.compare({ projects: "other" });

    expect(comparison.projects).toStrictEqual({
      created: ["other"],
      deleted: [],
    });
    expect(comparison.graphs.fileImports.deleted).toStrictEqual([]);
  });

  it("shows nothing of a project moved into the folder of a deleted one", async () => {
    const repository = await comparedRepository({
      lib: LIBRARY,
      old: {
        files: { ...LIBRARY.files, "src/first.ts": 'import "./second";' },
      },
    });
    repository.remove("packages/old");
    repository.git("mv", "packages/lib", "packages/old");

    const alone = await repository.compare({ projects: "lib" });
    const all = await repository.compare();

    expect(countChanges(alone)).toBe(0);
    expect(alone.projects).toStrictEqual({ created: [], deleted: [] });
    expect(all.projects).toStrictEqual({ created: [], deleted: ["old"] });
    expect(all.graphs.fileImports.created).toStrictEqual([]);
    expect(
      all.graphs.fileImports.deleted.map(({ source }) => source.project),
    ).toStrictEqual(["old"]);
  });

  it.each([
    { created: ["other"], deleted: [], projects: "other" },
    { created: ["other"], deleted: [], projects: "packages/lib" },
    { created: [], deleted: ["lib"], projects: "lib" },
    { created: ["other"], deleted: ["lib"], projects: "packages/*" },
    { created: ["other"], deleted: ["lib"], projects: undefined },
  ])(
    "tells a deleted project from the one in its folder, asked for $projects",
    async ({ created, deleted, projects }) => {
      const repository = await comparedRepository({ lib: LIBRARY });
      repository.remove("packages/lib");
      repository.write(
        workspaceFiles({
          other: {
            files: { "src/new.ts": "export const fresh = true;\n" },
            root: "packages/lib",
          },
        }),
      );

      const comparison = await repository.compare({ projects });

      expect(comparison.projects).toStrictEqual({ created, deleted });
    },
  );

  it("shows nothing of two projects that swap folders", async () => {
    const repository = await comparedRepository({
      lib: LIBRARY,
      other: { files: { ...LIBRARY.files, "src/second.ts": LINES } },
    });
    repository.git("mv", "packages/lib", "packages/swapped");
    repository.git("mv", "packages/other", "packages/lib");
    repository.git("mv", "packages/swapped", "packages/other");

    for (const projects of [undefined, "lib"]) {
      const comparison = await repository.compare({ projects });

      expect(countChanges(comparison)).toBe(0);
      expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
    }
  });

  it("follows a moved project's files past those of the project now in its folder", async () => {
    const repository = await comparedRepository({ lib: LIBRARY });
    repository.git("mv", "packages/lib", "packages/library");
    repository.write(
      workspaceFiles({ other: { ...LIBRARY, root: "packages/lib" } }),
    );

    const { graphs } = await repository.compare();

    expect(graphs.fileImports.deleted).toStrictEqual([]);
    expect(
      graphs.fileImports.created.map(({ source }) => source),
    ).toStrictEqual([{ name: "packages/lib/src/first.ts", project: "other" }]);
  });

  it("compares a project at the workspace root, without the files of those beneath it", async () => {
    const repository = await comparedRepository({
      lib: LIBRARY,
      whole: { ...LIBRARY, root: "." },
    });
    // The root's own configuration reaches every file of the workspace.
    repository.write({
      "packages/lib/src/third.ts": 'import "./second";\n',
      "src/third.ts": 'import "./second";\n',
      "tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, noResolve: true, target: "es2022" },
        include: ["**/src/*.ts"],
      }),
    });

    for (const projects of [".", "whole"]) {
      const comparison = await repository.compare({ projects });

      expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
      expect(comparison.graphs.fileImports.created).toStrictEqual([
        {
          source: { name: "src/third.ts", project: "whole" },
          target: { name: "src/second.ts", project: "whole" },
        },
      ]);
      expect(comparison.projectFiles["whole"]?.root).toBe(".");
    }
  });

  it("finds a cycle in a nested project no tsconfig covers but its parent's", async () => {
    const repository = await comparedRepository({ lib: LIBRARY });
    repository.write(
      workspaceFiles({
        plugin: { files: {}, root: "packages/lib/src/plugin" },
      }),
    );
    repository.write({
      "packages/lib/src/plugin/first.ts": 'import "./second";\n',
      "packages/lib/src/plugin/second.ts": 'import "./first";\n',
    });

    const { graphs } = await repository.compare();

    expect(graphs.fileImports.cycles.created).toStrictEqual([
      [
        { name: "packages/lib/src/plugin/first.ts", project: "lib" },
        { name: "packages/lib/src/plugin/second.ts", project: "lib" },
      ],
    ]);
  });

  // Why a workspace comparison takes affected projects, not only changed ones.
  it("shows a dependency only a dependent's graph holds, though the dependent's files did not change", async () => {
    const library = (imports: string): Record<string, string> => ({
      ...LIBRARY.files,
      "src/extra.module.ts": moduleSource("ExtraModule"),
      "src/lib.module.ts": [
        'import { Module } from "@nestjs/common";',
        'import { ExtraModule } from "./extra.module";',
        "export class LibraryModule {",
        "  static forRoot() {",
        `    return { module: LibraryModule, imports: [${imports}] };`,
        "  }",
        "}",
        "Module({})(LibraryModule);",
        "",
      ].join("\n"),
    });
    const repository = await comparedRepository({
      app: {
        ...APP,
        files: {
          "src/app.module.ts": [
            'import { Module } from "@nestjs/common";',
            'import { LibraryModule } from "../../lib/src/lib.module";',
            "export class AppModule {}",
            "Module({ imports: [LibraryModule.forRoot()] })(AppModule);",
            "",
          ].join("\n"),
        },
      },
      lib: { ...LIBRARY, files: library("") },
    });
    repository.write({
      "packages/lib/src/lib.module.ts":
        library("ExtraModule")["src/lib.module.ts"] ?? "",
    });

    const changedAlone = await repository.compare({
      projects: "packages/lib",
    });
    const affected = await repository.compare({
      projects: "packages/lib,packages/app",
    });

    expect(changedAlone.graphs.nestjsModules.created).toStrictEqual([]);
    expect(affected.graphs.nestjsModules.created).toHaveLength(1);
  });

  // The folders a host names for a project the branch added or renamed.
  it.each([
    [
      "added",
      "packages/tool",
      { "packages/tool/project.json": JSON.stringify({ name: "tool" }) },
      { created: ["tool"], deleted: [] },
    ],
    [
      "renamed",
      "packages/app",
      {
        "packages/app/project.json": JSON.stringify({
          implicitDependencies: ["lib"],
          name: "application",
          tags: ["framework:nestjs"],
        }),
      },
      { created: [], deleted: [] },
    ],
  ])(
    "compares a project the branch %s, selected by its folder",
    async (_change, projects, files, expected) => {
      const repository = await comparedRepository(PROJECTS);
      repository.write(files);

      const comparison = await repository.compare({ projects });

      expect(comparison.projects).toStrictEqual(expected);
    },
  );

  it("covers a deleted project's former folder, tolerating one that held none", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.remove("packages/app");

    const comparison = await repository.compare({
      formerDirectories: ["packages/app", "templates/{{name}}"],
    });

    expect(comparison.projects).toStrictEqual({
      created: [],
      deleted: ["app"],
    });
  });

  it("compares nothing when only folders that held no project are named", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.remove("packages/app");

    const comparison = await repository.compare({
      formerDirectories: ["templates/{{name}}"],
    });

    expect(countChanges(comparison)).toBe(0);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("refuses a selection neither side holds", async () => {
    const repository = await comparedRepository(PROJECTS);

    await expect(
      repository.compare({ projects: "app,gone", tags: "scope:none" }),
    ).rejects.toThrow("neither side holds a project matching gone, scope:none");
  });

  it.each([{ projects: "" }, { tags: " , " }, { projects: ",", tags: "" }])(
    "refuses %o before opening either side",
    async (selection) => {
      const repository = await comparedRepository(PROJECTS);
      const open = vi.spyOn(SnapshotsService.prototype, "open");

      await expect(repository.compare(selection)).rejects.toThrow(
        "--projects and --tags name no project",
      );
      expect(open).not.toHaveBeenCalled();
    },
  );

  it("compares a base whose configuration is of an older format", async () => {
    const repository = await comparedRepository(PROJECTS, {
      files: { "codependix.config.json": JSON.stringify({ graphs: ["nx"] }) },
    });
    repository.write({
      "codependix.config.json": JSON.stringify({
        projectConfigurationPath: "codependix.config.json",
        projectTsconfigPath: "tsconfig.json",
      }),
    });

    const comparison = await repository.compare();

    expect(countChanges(comparison)).toBe(0);
  });

  it("compares under a configuration the branch adds", async () => {
    const repository = await comparedRepository(PROJECTS);
    repository.write({ "added.json": configurationOf("added.json") });

    const comparison = await repository.compare({
      configurationPath: "added.json",
    });

    expect(countChanges(comparison)).toBe(0);
  });

  it("reads the before side under the configuration the branch moved", async () => {
    // No module file by the usual name, so only a configuration finds the root.
    const booting = (file: string): string =>
      configurationOf("codependix.config.json", "AppModule", file);
    const repository = await comparedRepository(
      {
        app: {
          ...APP,
          files: { "src/old.ts": APP.files["src/app.module.ts"] ?? "" },
        },
        lib: LIBRARY,
      },
      { files: { "codependix.config.json": booting("src/old.ts") } },
    );
    repository.git("mv", "codependix.config.json", "moved.json");
    repository.git("mv", "packages/app/src/old.ts", "packages/app/src/new.ts");
    repository.write({ "moved.json": booting("src/new.ts") });

    const comparison = await repository.compare({
      configurationPath: "moved.json",
    });

    // The before side lacks the new file, so it boots what its own file named.
    expect(countChanges(comparison)).toBe(0);
  });

  it("says which side failed, with its own error", async () => {
    const repository = await comparedRepository({
      app: {
        ...APP,
        files: { "src/app.module.ts": 'throw new Error("broken at base");\n' },
      },
      lib: LIBRARY,
    });
    repository.write({ "packages/app/src/app.module.ts": "export {};\n" });

    await expect(repository.compare()).rejects.toThrow(
      /the side before the branch could not be measured: .*graph of app could not be built: broken at base/,
    );
  });

  it("removes the folder a killed run left behind", async () => {
    const leftover = mkdtempSync(path.join(tmpdir(), SIDE_PREFIX));
    const long = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    utimesSync(leftover, long, long);
    const repository = await comparedRepository(PROJECTS);

    await repository.compare({ base: "HEAD", head: "HEAD" });

    expect(existsSync(leftover)).toBe(false);
  });
});
