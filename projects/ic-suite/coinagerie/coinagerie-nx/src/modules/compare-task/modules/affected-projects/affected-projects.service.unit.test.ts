import { afterEach, describe, expect, it } from "vitest";

import { FileChangesService, NxService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";

import { AffectedProjectsService } from "./affected-projects.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";

const MODULE_OPTIONS = { mocks: [FileChangesService, NxService] };

describe(AffectedProjectsService, () => {
  let workspace: FakeWorkspace | undefined;

  afterEach(() => {
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AffectedProjectsService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(AffectedProjectsService);
  });

  it("sorts both lists, against the base it resolved", async () => {
    workspace = createFakeWorkspace({
      "c/words.config.ts": "",
      "d/words.config.ts": "",
    });
    const { instance, mock } = await buildTestingModule(
      AffectedProjectsService,
      MODULE_OPTIONS,
    );
    mock(FileChangesService).list.mockReturnValue({
      added: [],
      base: "origin/main",
      deleted: ["b/words.config.ts", "a/words.config.ts"],
      modified: [],
    });
    mock(NxService).listAffected.mockReturnValue([
      { directory: "d", name: "d" },
      { directory: "c", name: "c" },
    ]);

    expect(
      instance.list({
        projectConfigurationPath: "words.config.ts",
        target: "coinagerie-compare",
        workspaceRoot: workspace.root,
      }),
    ).toStrictEqual({
      base: "origin/main",
      directories: ["c", "d"],
      formerDirectories: ["a", "b"],
    });
  });

  it("leaves out the workspace's own project when it holds no configuration", async () => {
    workspace = createFakeWorkspace({
      "c/words.config.ts": "",
      "tools/project.json": "{}",
    });
    const { instance, mock } = await buildTestingModule(
      AffectedProjectsService,
      MODULE_OPTIONS,
    );
    mock(FileChangesService).list.mockReturnValue({
      added: [],
      base: "main",
      deleted: ["a/words.config.ts"],
      modified: [],
    });
    mock(NxService).listAffected.mockReturnValue([
      { directory: "c", name: "c" },
      { directory: "tools", name: "tools" },
    ]);

    expect(
      instance.list({
        projectConfigurationPath: "./words.config.ts",
        target: "coinagerie-compare",
        workspaceRoot: workspace.root,
      }),
    ).toStrictEqual({
      base: "main",
      directories: ["c"],
      formerDirectories: ["a"],
    });
  });
});
