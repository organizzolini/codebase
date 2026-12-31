import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../../../execution/execution.service";
import { ConfigurationSourcesService } from "../configuration-sources/configuration-sources.service";
import { TaskOutputsService } from "../task-outputs/task-outputs.service";

import { ConfigurationInputsService } from "./configuration-inputs.service";

/** What the ConfigurationInputsService is built with. */
const DEPENDENCIES = {
  providers: [
    ConfigurationSourcesService,
    ExecutionService,
    TaskOutputsService,
  ],
};

describe(ConfigurationInputsService, () => {
  let service: ConfigurationInputsService;

  /** A folder holding a workspace, a repository of its own when asked. */
  function createWorkspace(
    files: Record<string, string>,
    isRepository = true,
  ): string {
    const folder = createTemporaryDirectory("configuration-inputs");
    writeFileTree(folder, files);

    if (isRepository) {
      new ExecutionService().executeOrThrow(
        ["git", "init", "--quiet", path.join(folder, "workspace")],
        {
          env: { GIT_DIR: undefined, GIT_WORK_TREE: undefined },
        },
      );
    }

    return path.join(folder, "workspace");
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ConfigurationInputsService,
      DEPENDENCIES,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ConfigurationInputsService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(ConfigurationInputsService);
  });

  it("names each project's configurations and what they import, and which Nx cannot see", () => {
    const workspaceRoot = createWorkspace({
      "outside.mjs": "",
      "workspace/.gitignore": "generated.mjs\n",
      "workspace/generated.mjs": "",
      "workspace/packages/app/a.config.mjs": 'import "../../shared.mjs";',
      "workspace/packages/far/a.config.mjs": 'import "../../../outside.mjs";',
      "workspace/packages/made/a.config.mjs": 'import "../../generated.mjs";',
      "workspace/shared.mjs": "",
      "workspace/tools/all.config.mjs": 'import "../shared.mjs";',
    });
    const shared = path.join(workspaceRoot, "tools/all.config.mjs");

    const { problem, projects } = service.list({
      configurations: new Map(
        ["app", "bare", "far", "made"].map((name) => [
          name,
          [shared, path.join(workspaceRoot, "packages", name, "a.config.mjs")],
        ]),
      ),
      workspaceRoot,
    });

    expect(problem).toBeUndefined();
    expect(projects).toStrictEqual(
      new Map([
        [
          "app",
          {
            inputs: [
              "{workspaceRoot}/tools/all.config.mjs",
              "{workspaceRoot}/shared.mjs",
              "{workspaceRoot}/packages/app/a.config.mjs",
            ],
            isTracked: true,
          },
        ],
        [
          "bare",
          {
            inputs: [
              "{workspaceRoot}/tools/all.config.mjs",
              "{workspaceRoot}/shared.mjs",
            ],
            isTracked: true,
          },
        ],
        [
          "far",
          {
            inputs: [
              "{workspaceRoot}/tools/all.config.mjs",
              "{workspaceRoot}/shared.mjs",
              "{workspaceRoot}/packages/far/a.config.mjs",
            ],
            isTracked: false,
          },
        ],
        [
          "made",
          {
            inputs: [
              "{workspaceRoot}/tools/all.config.mjs",
              "{workspaceRoot}/shared.mjs",
              "{workspaceRoot}/packages/made/a.config.mjs",
              "{workspaceRoot}/generated.mjs",
            ],
            isTracked: false,
          },
        ],
      ]),
    );
  }, 30_000);

  it("tracks none where git cannot say what it ignores, giving the reason", () => {
    const workspaceRoot = createWorkspace(
      { "workspace/a.config.mjs": "" },
      false,
    );

    const { problem, projects } = service.list({
      configurations: new Map([
        [".", [path.join(workspaceRoot, "a.config.mjs")]],
      ]),
      workspaceRoot,
    });

    expect(problem).toContain("not a git repository");
    expect(projects.get(".")).toStrictEqual({
      inputs: ["{workspaceRoot}/a.config.mjs"],
      isTracked: false,
    });
  }, 30_000);
});
