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

  it.each([
    ["a project.json", { "tools/project.json": "{}" }, true],
    [
      "a package.json naming a package",
      { "tools/package.json": '{"name":"tools"}' },
      true,
    ],
    ["an unnamed package.json", { "tools/package.json": "{}" }, false],
    [
      "a package.json with an empty name",
      { "tools/package.json": '{"name":""}' },
      false,
    ],
    ["a package.json that is no JSON", { "tools/package.json": "{" }, false],
    ["a package.json that is no object", { "tools/package.json": "1" }, false],
    ["no manifest", {}, false],
  ])("reads a folder holding %s", (_case, manifests, expected) => {
    const workspaceRoot = createWorkspace(manifests);

    expect(service.isProject({ projectRoot: "tools", workspaceRoot })).toBe(
      expected,
    );
    expect(
      service.find({
        configurationPath: "tools/suite/shared.ts",
        workspaceRoot,
      }),
    ).toBe(expected ? "tools" : undefined);
  });
});
