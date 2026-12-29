import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  InstanceDiscoveryDirectoriesService,
  ParentService,
} from "@conformetry/core";
import { createMock } from "@golevelup/ts-vitest";
import { FsTree } from "nx/src/generators/tree";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PatternsService } from "./modules/patterns/patterns.service";
import { PathsModule } from "./paths.module";
import { PathsService } from "./paths.service";

import type { InstancesService } from "../instances/instances.service";
import type { ProjectsService } from "../plugin/modules/projects/projects.service";
import type { ScopeService } from "../scope/scope.service";
import type { Instance, InstanceGroupService } from "@conformetry/core";
import type { ConfigurationService } from "@conformetry/input";
import type { Tree } from "@nx/devkit";

/**
 * Builds a workspace whose modules sit under `src/modules`, plus one stray
 * directory elsewhere, so the "most common parent" rule has something to beat.
 */
async function populateWorkspace(workspaceRoot: string): Promise<void> {
  for (const moduleName of ["differences", "logger"]) {
    const modulePath = path.join(
      workspaceRoot,
      "packages/widgets/src/modules",
      moduleName,
    );

    await mkdir(modulePath, { recursive: true });
    await writeFile(
      path.join(modulePath, `${moduleName}.service.ts`),
      "",
      "utf8",
    );
  }

  const strayPath = path.join(workspaceRoot, "packages/widgets/src/legacy/odd");

  await mkdir(strayPath, { recursive: true });
  await writeFile(path.join(strayPath, "odd.service.ts"), "", "utf8");
  await mkdir(path.join(workspaceRoot, "packages/empty"), { recursive: true });

  for (const project of [
    { name: "widgets", root: "packages/widgets" },
    { name: "empty", root: "packages/empty" },
  ]) {
    await writeFile(
      path.join(workspaceRoot, project.root, "project.json"),
      JSON.stringify({ name: project.name, root: project.root }),
      "utf8",
    );
  }

  await writeFile(
    path.join(workspaceRoot, "conformetry.config.json"),
    JSON.stringify({
      generators: [
        {
          instances: [{ patterns: ["packages/*/src/*/*"] }],
          name: "widget",
          templatePath: "templates/widget",
        },
      ],
    }),
    "utf8",
  );
}

describe(PathsService, () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-paths");
  let configurationPath: string;
  let service: PathsService;
  let tree: Tree;
  let workspaceRoot: string;

  beforeAll(async () => {
    const built = await buildTestingModule(PathsService, {
      imports: [PathsModule],
    });

    service = built.instance;
    workspaceRoot = readWorkspaceRoot();
    await populateWorkspace(workspaceRoot);
    configurationPath = path.join(workspaceRoot, "conformetry.config.json");
    // A real tree over the temporary workspace: `readProjectConfiguration`
    // walks the tree for `project.json` files rather than reading one path,
    // so a hand-rolled fake cannot stand in for it.
    tree = new FsTree(workspaceRoot, false);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PathsService, {
      imports: [PathsModule],
    });

    expect(instance).toBeInstanceOf(PathsService);
  });

  describe("resolveGenerationPath", () => {
    it("honours an explicit directory", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { directory: "somewhere/else", name: "my-widget" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "somewhere/else"));
    });

    it("returns the directory the project's existing modules sit in", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/modules"));
    });

    it("places a new instance in the folder a tagged group names", async () => {
      // A group stating where instances belong beats inferring it from where
      // they already are — inference answers nothing in an empty project.
      const scopedPath = path.join(workspaceRoot, "scoped.config.json");

      await writeFile(
        scopedPath,
        JSON.stringify({
          generators: [
            {
              instances: [
                { patterns: ["src/widgets/*"], tags: ["type:package"] },
              ],
              name: "widget",
              templatePath: "templates/widget",
            },
          ],
        }),
        "utf8",
      );

      await expect(
        service.resolveGenerationPath({
          configurationPath: scopedPath,
          generatorName: "widget",
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/widgets"));
    });

    it("infers the folder when the named generator has no tagged group", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          generatorName: "widget",
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/modules"));
    });

    it("infers the folder when no generator by that name exists", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          generatorName: "not-a-generator",
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/modules"));
    });

    it("writes into an existing module when one is named", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: {
            module: "differences",
            name: "my-widget",
            project: "widgets",
          },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(
        path.join(workspaceRoot, "packages/widgets/src/modules/differences"),
      );
    });

    it("refuses a module the project does not have", async () => {
      // Placing the files at a made-up path instead scattered a stray
      // directory across the project root and reported success.
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: {
            module: "no-such-module",
            name: "my-service",
            project: "widgets",
          },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow("has no module named no-such-module");
    });

    it("finds a module nested in another one's folder named like the scoped directory", async () => {
      const nestedPath = path.join(workspaceRoot, "nested.config.json");
      const nestedRoot = path.join(
        workspaceRoot,
        "packages/widgets/src/widgets",
      );

      await writeFile(
        nestedPath,
        JSON.stringify({
          generators: [
            {
              instances: [
                { patterns: ["src/widgets/*"], tags: ["type:package"] },
              ],
              name: "widget",
              templatePath: "templates/widget",
            },
          ],
        }),
        "utf8",
      );
      await mkdir(path.join(nestedRoot, "alpha/widgets/beta"), {
        recursive: true,
      });

      await expect(
        service.resolveGenerationPath({
          configurationPath: nestedPath,
          generatorName: "widget",
          inputs: { module: "beta", name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(nestedRoot, "alpha/widgets/beta"));
    });

    it("places a unit under the parent named, in a folder named like the scoped directory", async () => {
      const nestedPath = path.join(workspaceRoot, "parent.config.json");
      const nestedRoot = path.join(
        workspaceRoot,
        "packages/widgets/src/widgets",
      );

      await writeFile(
        nestedPath,
        JSON.stringify({
          generators: [
            {
              instances: [
                { patterns: ["src/widgets/*"], tags: ["type:package"] },
              ],
              name: "widget",
              templatePath: "templates/widget",
            },
          ],
        }),
        "utf8",
      );
      await mkdir(path.join(nestedRoot, "alpha"), { recursive: true });

      await expect(
        service.resolveGenerationPath({
          configurationPath: nestedPath,
          generatorName: "widget",
          inputs: { name: "my-widget", parent: "alpha", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(nestedRoot, "alpha/widgets"));
    });

    it("refuses a parent for a generator with no scoped directory", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          generatorName: "not-a-generator",
          inputs: { name: "my-widget", parent: "alpha", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow("has no scoped directory");
    });

    it("falls back to the project root when it has no modules yet", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget", project: "empty" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/empty"));
    });

    it("returns the directory its type's projects already sit in", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-package", type: "packages" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages"));
    });

    it("uses the type itself when no project sits under that directory", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-tool", type: "tools" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "tools"));
    });

    it("ignores a project's modules that sit outside its own root", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget", project: "empty" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBeDefined();
    });

    it("refuses to place a new project at the workspace root", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          generatorName: "tanstack-application",
          inputs: { name: "my-widget" },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow(
        "Generator tanstack-application cannot tell where to write its output",
      );
    });

    it("tells the user how to place a new project it refuses", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget" },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow(
        /This generator cannot tell where to write its output\. Pass --directory=<parent folder>.*declare a type input/u,
      );
    });

    it("places a new project at an explicit directory instead of refusing it", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath,
          generatorName: "tanstack-application",
          inputs: { directory: "applications", name: "my-widget" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "applications"));
    });
  });

  describe("resolveGenerationPath with instances", () => {
    let directoriesPath: string;

    beforeAll(async () => {
      directoriesPath = path.join(workspaceRoot, "directories.config.json");
      await writeFile(
        directoriesPath,
        JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["projects/**/*-web"] }],
              name: "web",
              templatePath: "templates/web",
            },
          ],
        }),
        "utf8",
      );
    });

    it("defaults to the parent of the first instance pattern", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath: directoriesPath,
          generatorName: "web",
          inputs: { name: "my-web" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "projects"));
    });

    it("accepts a directory matching an allowed pattern", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath: directoriesPath,
          generatorName: "web",
          inputs: { directory: "projects/caelundas", name: "my-web" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "projects/caelundas"));
    });

    it("refuses a directory outside the allowed set, naming the patterns", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath: directoriesPath,
          generatorName: "web",
          inputs: { directory: "packages", name: "my-web" },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow(
        /cannot generate into packages\. Allowed directories: projects\/\*\*\./u,
      );
    });

    it("refuses placing into the workspace root when a generator narrows directories", async () => {
      await expect(
        service.resolveGenerationPath({
          configurationPath: directoriesPath,
          generatorName: "web",
          inputs: { directory: ".", name: "my-web" },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow(/cannot generate into the workspace root/u);
    });

    it("ignores instance groups without patterns when resolving allowed directories", async () => {
      const mixedPath = path.join(
        workspaceRoot,
        "mixed-directories.config.json",
      );

      await writeFile(
        mixedPath,
        JSON.stringify({
          generators: [
            {
              instances: [{}, { patterns: ["projects/**/*-web"] }],
              name: "web",
              templatePath: "templates/web",
            },
          ],
        }),
        "utf8",
      );

      await expect(
        service.resolveGenerationPath({
          configurationPath: mixedPath,
          generatorName: "web",
          inputs: { directory: "projects/caelundas", name: "my-web" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "projects/caelundas"));
    });
  });

  describe("resolveGenerationPath with literal instance paths", () => {
    it("defaults to the instance's parent but does not restrict a directory", async () => {
      const literalPath = path.join(workspaceRoot, "literal.config.json");

      await writeFile(
        literalPath,
        JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["projects/known"] }],
              name: "known",
              templatePath: "templates/known",
            },
          ],
        }),
        "utf8",
      );

      await expect(
        service.resolveGenerationPath({
          configurationPath: literalPath,
          generatorName: "known",
          inputs: { name: "my-known" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "projects"));
      await expect(
        service.resolveGenerationPath({
          configurationPath: literalPath,
          generatorName: "known",
          inputs: { directory: "elsewhere", name: "my-known" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "elsewhere"));
    });
  });

  describe("resolveGenerationPath with a crafted set of instances", () => {
    /**
     * Builds a `PathsService` whose collaborators are stubbed, so instances can be shaped by hand.
     */
    function createIsolatedService(instances: Instance[]): PathsService {
      const directoriesService = new InstanceDiscoveryDirectoriesService();

      return new PathsService(
        createMock<InstancesService>({
          findProjectInstances: vi
            .fn<InstancesService["findProjectInstances"]>()
            .mockResolvedValue(instances),
        }),
        createMock<ConfigurationService>(),
        directoriesService,
        createMock<InstanceGroupService>(),
        createMock<ScopeService>(),
        new PatternsService(directoriesService),
        new ParentService(),
        createMock<ProjectsService>({
          findProject: () => ({
            name: "widgets",
            root: "packages/widgets",
            tags: [],
          }),
        }),
      );
    }

    it("ignores a project-level instance when inferring the module parent", async () => {
      // A project itself can be discovered as an instance — its own template
      // matches the directory holding it, not a directory inside it — and
      // that instance's parent path sits outside the project root entirely.
      const isolatedService = createIsolatedService([
        { name: "widgets", path: path.join(workspaceRoot, "packages") },
        {
          name: "differences",
          path: path.join(workspaceRoot, "packages/widgets/src/modules"),
        },
      ]);

      await expect(
        isolatedService.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/modules"));
    });

    it("writes into the module folder, not a same-named file instance inside it", async () => {
      const modulesPath = path.join(
        workspaceRoot,
        "packages/widgets/src/modules",
      );
      const isolatedService = createIsolatedService([
        {
          fileScope: [path.join(modulesPath, "differences/differences.ts")],
          name: "differences",
          path: path.join(modulesPath, "differences"),
        },
        { name: "differences", path: modulesPath },
      ]);

      await expect(
        isolatedService.resolveGenerationPath({
          configurationPath,
          inputs: {
            module: "differences",
            name: "my-widget",
            project: "widgets",
          },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(modulesPath, "differences"));
    });

    it("breaks a tie between equally common parents alphabetically", async () => {
      const isolatedService = createIsolatedService([
        {
          name: "differences",
          path: path.join(workspaceRoot, "packages/widgets/src/modules"),
        },
        {
          name: "other",
          path: path.join(workspaceRoot, "packages/widgets/src/alpha"),
        },
      ]);

      await expect(
        isolatedService.resolveGenerationPath({
          configurationPath,
          inputs: { name: "my-widget", project: "widgets" },
          tree,
          workspaceRoot,
        }),
      ).resolves.toBe(path.join(workspaceRoot, "packages/widgets/src/alpha"));
    });
  });
});
