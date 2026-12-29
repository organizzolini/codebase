import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { WorkspaceProjectService } from "./workspace-project.service";

describe(WorkspaceProjectService, () => {
  let service: WorkspaceProjectService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(WorkspaceProjectService));
  });

  /** A workspace holding the two files a configuration path can name. */
  function createWorkspace(manifests: Record<string, string>): string {
    const workspaceRoot = createTemporaryDirectory("workspace-project");
    writeFileTree(workspaceRoot, {
      "shared.ts": "",
      "tools/suite/shared.ts": "",
      ...manifests,
    });

    return workspaceRoot;
  }

  /** The project found when `projects` are folders holding a `project.json`. */
  function find(
    configurationPath: string,
    ...projects: string[]
  ): string | undefined {
    const workspaceRoot = createWorkspace(
      Object.fromEntries(
        projects.map((folder) => [`${folder}/project.json`, "{}"]),
      ),
    );

    return service.find({ configurationPath, workspaceRoot });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WorkspaceProjectService);

    expect(instance).toBeInstanceOf(WorkspaceProjectService);
  });

  it.each(["tools/suite/shared.ts", "./tools//suite/shared.ts"])(
    "finds the deepest project holding %s",
    (configurationPath) => {
      expect(find(configurationPath, ".", "tools", "tools/suite")).toBe(
        "tools/suite",
      );
      expect(find(configurationPath, ".", "tools")).toBe("tools");
    },
  );

  it.each([
    ["a configuration at the root without a root project", "shared.ts"],
    ["a configuration in a plain folder", "tools/suite/shared.ts"],
  ])("finds no project for %s", (_case, configurationPath) => {
    expect(find(configurationPath, "packages/alpha")).toBeUndefined();
  });

  it("finds the root project", () => {
    expect(find("shared.ts", ".", "tools")).toBe(".");
  });

  it.each(["typo.ts", "tools", "../outside.ts"])(
    "refuses %s, which names no file of the workspace",
    (configurationPath) => {
      expect(() => find(configurationPath, ".")).toThrow(
        `configurationPath names "${configurationPath}", which is not a file of the workspace`,
      );
    },
  );

  const workspaces = '{"name":"acme","workspaces":["tools"]}';

  it.each([
    ["a project.json", { "tools/project.json": "{}" }, true],
    [
      "a package.json of an npm workspace",
      { "package.json": workspaces, "tools/package.json": '{"name":"tools"}' },
      true,
    ],
    [
      "an unnamed package.json of an npm workspace",
      { "package.json": workspaces, "tools/package.json": "{}" },
      true,
    ],
    [
      "a package.json of a pnpm workspace",
      {
        "package.json": "{}",
        "pnpm-workspace.yaml": "packages:\n  - tools\n",
        "tools/package.json": "{}",
      },
      true,
    ],
    [
      "a package.json the workspace leaves out",
      {
        "package.json": '{"workspaces":["packages/*"]}',
        "tools/package.json": '{"name":"tools"}',
      },
      false,
    ],
    [
      "a package.json without a workspace",
      { "tools/package.json": '{"name":"tools"}' },
      false,
    ],
    ["no manifest", { "package.json": workspaces }, false],
  ])("reads a folder holding %s", (_case, manifests, expected) => {
    const workspaceRoot = createWorkspace(manifests);

    expect(
      service.findProjects({
        files: ["tools/package.json", "tools/project.json"],
        workspaceRoot,
      }),
    ).toStrictEqual(expected ? ["tools"] : []);
    expect(
      service.find({
        configurationPath: "tools/suite/shared.ts",
        workspaceRoot,
      }),
    ).toBe(expected ? "tools" : undefined);
  });

  it.each([
    ["an nx key", '{"nx":{}}', ["."]],
    ["a name alone", '{"name":"root"}', []],
  ])("reads a root package.json with %s", (_case, manifest, expected) => {
    expect(
      service.findProjects({
        files: ["package.json"],
        workspaceRoot: createWorkspace({ "package.json": manifest }),
      }),
    ).toStrictEqual(expected);
  });

  it("finds the deepest project holding each folder", () => {
    const workspaceRoot = createWorkspace({
      "package.json": '{"name":"acme","workspaces":["tools/suite"],"nx":{}}',
      "packages/alpha/project.json": "{}",
      "tools/suite/package.json": "{}",
    });

    expect(
      service.findHolders({
        folders: [
          "packages/alpha",
          "packages/alpha/src/modules/widget",
          "src/modules/widget",
          "tools/suite/src",
          "tools",
        ],
        workspaceRoot,
      }),
    ).toStrictEqual(
      new Map([
        ["packages/alpha", "packages/alpha"],
        ["packages/alpha/src/modules/widget", "packages/alpha"],
        ["src/modules/widget", "."],
        ["tools", "."],
        ["tools/suite/src", "tools/suite"],
      ]),
    );
  });

  it("finds no holder for a folder outside every project", () => {
    expect(
      service.findHolders({
        folders: ["tools/suite"],
        workspaceRoot: createWorkspace({}),
      }),
    ).toStrictEqual(new Map());
  });

  it("lists the projects of the files Nx reads", () => {
    const workspaceRoot = createWorkspace({
      ".gitignore": "generated\n",
      ".nxignore": "templates/**/project.json\n",
      "fixtures/package.json": "{}",
      "generated/project.json": "{}",
      "node_modules/some-package/project.json": "{}",
      "package.json": '{"name":"acme","workspaces":["tools"],"nx":{}}',
      "packages/alpha/package.json": "{}",
      "packages/alpha/project.json": "{}",
      "templates/widget/{{name}}/project.json": "{}",
      "tools/package.json": "{}",
    });

    expect(service.listProjects(workspaceRoot).toSorted()).toStrictEqual([
      ".",
      "packages/alpha",
      "tools",
    ]);
  });

  it("names the installed Nx when it cannot list files", () => {
    const workspaceRoot = createWorkspace({
      "node_modules/nx/package.json": '{"name":"nx","version":"99.1.2"}',
      "node_modules/nx/src/utils/workspace-context.js": "",
    });

    expect(() => service.listProjects(workspaceRoot)).toThrow(
      "needs globWithWorkspaceContextSync from nx/src/utils/workspace-context to tell which folders are projects, and the installed Nx 99.1.2 does not provide them",
    );
  });

  it.each([
    [
      "lacks one of its functions",
      "exports.buildPackageJsonPatterns = () => ({});",
    ],
    ["cannot be loaded", "throw new Error('moved');"],
  ])("names the installed Nx when its plugin %s", (_case, plugin) => {
    const workspaceRoot = createWorkspace({
      "node_modules/nx/package.json": '{"name":"nx","version":"99.1.2"}',
      "node_modules/nx/src/plugins/package-json.js": plugin,
      "package.json": "{}",
    });

    expect(() =>
      service.findProjects({ files: ["package.json"], workspaceRoot }),
    ).toThrow(
      "needs buildPackageJsonPatterns and buildPackageJsonWorkspacesMatcher from nx/src/plugins/package-json to tell which folders are projects, and the installed Nx 99.1.2 does not provide them",
    );
  });
});
