import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { WorkspaceProjectService } from "./workspace-project.service";

describe(WorkspaceProjectService, () => {
  let service: WorkspaceProjectService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(WorkspaceProjectService));
  });

  /** The project found when only `projects` are folders of one. */
  function find(configurationPath: string, ...projects: string[]): string {
    const workspaceRoot = createTemporaryDirectory("workspace-project");
    writeFileTree(workspaceRoot, {
      "shared.ts": "",
      "tools/suite/shared.ts": "",
    });

    return service.find({
      configurationPath,
      isProject: (folder) => projects.includes(folder),
      workspaceRoot,
    });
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

  it("finds the root project, and refuses a file no project holds", () => {
    expect(find("shared.ts", ".", "tools")).toBe(".");
    expect(() => find("shared.ts", "tools")).toThrow(
      'configurationPath names "shared.ts", which no project this plugin gives targets to holds',
    );
  });

  it.each(["typo.ts", "tools", "../outside.ts"])(
    "refuses %s, which names no file of the workspace",
    (configurationPath) => {
      expect(() => find(configurationPath, ".")).toThrow(
        `configurationPath names "${configurationPath}", which is not a file of the workspace`,
      );
    },
  );
});
