import { ConfigurationModule } from "@codometer/input";
import { logger } from "@nx/devkit";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";

import { ComparedProjectsService } from "./compared-projects.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { MockInstance } from "vitest";

/** What the ComparedProjectsService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule],
} satisfies TestingModuleOptions;

describe(ComparedProjectsService, () => {
  let service: ComparedProjectsService;
  let warn: MockInstance<typeof logger.warn>;
  let workspace: FakeWorkspace | undefined;

  /** Asks which of four projects a workspace configuration compares. */
  async function find(
    configuration: string,
    workspaceProject?: string,
  ): Promise<string[] | undefined> {
    workspace = createFakeWorkspace({
      "codometer.config.json": "{}",
      "package.json": "{}",
      "packages/a/codometer.config.json": "{}",
      "packages/a/project.json": "{}",
      "packages/b/codometer.config.json": "{}",
      "packages/b/package.json": "{}",
      "packages/other/package.json": "{}",
      "workspace.config.json": configuration,
    });
    const compared = await service.find({
      configurationPath: "workspace.config.json",
      projectConfigurationPath: "codometer.config.json",
      projectRoots: [".", "packages/a", "packages/b", "packages/other"],
      workspaceProject,
      workspaceRoot: workspace.root,
    });

    return compared && [...compared];
  }

  /** A workspace configuration whose projects hold a file matching `marker`. */
  const marking = (marker: string): string =>
    JSON.stringify({
      changes: {
        projects: { configuration: "codometer.config.json", marker },
        types: [],
      },
      format: "json",
    });

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ComparedProjectsService,
      DEPENDENCIES,
    ));
  });

  beforeEach(() => {
    warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComparedProjectsService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(ComparedProjectsService);
  });

  it("finds every project the marker matches, the root too", async () => {
    await expect(
      find(marking("**/{package,project}.json")),
    ).resolves.toHaveLength(4);
    expect(warn).not.toHaveBeenCalled();
  });

  it("says which measured projects the marker leaves out", async () => {
    await expect(find(marking("**/project.json"))).resolves.toStrictEqual([
      "packages/a",
    ]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining(
        'of ., packages/b: no file there matches "**/project.json"',
      ),
    );
  });

  it("says nothing of the project whose report is of the whole repository", async () => {
    await expect(find(marking("**/project.json"), ".")).resolves.toStrictEqual([
      "packages/a",
    ]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("target of packages/b: no file there"),
    );
  });

  it("finds none, and says why, where nothing declares a change", async () => {
    await expect(find('{ "format": "json" }')).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("declares no `changes`"),
    );
  });

  it("finds every one, and says why, where the configuration cannot be read", async () => {
    await expect(find("7")).resolves.toHaveLength(4);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("fails until workspace.config.json can be read"),
    );
  });
});
