import { existsSync } from "node:fs";

import { TracedProjectsService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  DeletionsService,
  HeadNotCheckedOutError,
  NxService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AffectedProjectsService } from "./affected-projects.service";

import type { TracedProjects, WorkspaceProject } from "@callidescope/core";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type * as FileSystemHelpers from "@codebase/testing/file-system";

vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

const MOCKS = [
  ConfigurationService,
  NxService,
  DeletionsService,
  TracedProjectsService,
];

const ARGUMENTS = {
  configurationPath: "configuration/callidescope.config.ts",
  target: "callidescope-compare",
  workspaceRoot: "/workspace",
};

describe(AffectedProjectsService, () => {
  let built: Awaited<
    ReturnType<typeof buildTestingModule<AffectedProjectsService>>
  >;

  beforeEach(async () => {
    built = await buildTestingModule(AffectedProjectsService, {
      mocks: MOCKS,
    });
    built.mock(ConfigurationService).loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: createMock<ResolvedCallidescopeConfiguration>({
        projectConfigurationPath: "callidescope.config.ts",
        projectTsconfigPath: "tsconfig.json",
      }),
      path: "/workspace/callidescope.config.ts",
    });
    built
      .mock(ConfigurationService)
      .requireProjectTsconfigPath.mockImplementation(String);
    vi.mocked(existsSync).mockImplementation(
      (file) => !String(file).includes("unreadable"),
    );
  });

  /** Has Nx name these directories, and git these deletions. */
  function stubBranch(affected: string[], deleted: string[]): void {
    built.mock(DeletionsService).list.mockReturnValue({
      base: "origin/main",
      deleted,
    });
    built
      .mock(NxService)
      .listAffected.mockReturnValue(
        affected.map((directory) => ({ directory, name: directory })),
      );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AffectedProjectsService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(AffectedProjectsService);
  });

  it("asks Nx about the base git resolved, and the same head", async () => {
    stubBranch([], []);

    await expect(
      built.instance.list({ ...ARGUMENTS, head: "HEAD" }),
    ).resolves.toStrictEqual({
      base: "origin/main",
      directories: [],
    });
    expect(built.mock(DeletionsService).list).toHaveBeenCalledWith({
      base: undefined,
      head: "HEAD",
      workingDirectory: "/workspace",
    });
    expect(built.mock(NxService).listAffected).toHaveBeenCalledWith({
      base: "origin/main",
      head: "HEAD",
      target: "callidescope-compare",
    });
  });

  it("refuses a head that is not checked out, before asking Nx", async () => {
    built.mock(DeletionsService).list.mockImplementationOnce(() => {
      throw new HeadNotCheckedOutError("feature");
    });

    await expect(
      built.instance.list({ ...ARGUMENTS, head: "feature" }),
    ).rejects.toThrow(HeadNotCheckedOutError);
    expect(built.mock(NxService).listAffected).not.toHaveBeenCalled();
  });

  it("covers the affected programs and the deleted ones, and nothing else", async () => {
    stubBranch(
      ["packages/beta", "packages/unreadable", "packages/alpha"],
      [
        "packages/gone/tsconfig.json",
        "packages/alpha/src/removed.ts",
        "packages/beta/tsconfig.json",
      ],
    );

    await expect(built.instance.list(ARGUMENTS)).resolves.toMatchObject({
      directories: ["packages/alpha", "packages/beta", "packages/gone"],
    });
  });

  // Each root is traced on one side at least, or on neither.
  it.each([
    { affected: ["."], compared: true, roots: [""], shape: "alone" },
    {
      affected: ["."],
      compared: false,
      roots: ["", "a"],
      shape: "above others",
    },
    {
      affected: ["."],
      compared: true,
      ownConfiguration: true,
      roots: ["", "a"],
      shape: "above others, with its own configuration",
    },
    {
      affected: ["."],
      compared: true,
      deleted: ["callidescope.config.ts"],
      roots: ["a"],
      shape: "that lost its own configuration",
    },
    {
      compared: true,
      deleted: ["tsconfig.json"],
      roots: [],
      shape: "that lost its program",
    },
    {
      compared: false,
      deleted: ["tsconfig.json"],
      roots: ["a"],
      shape: "above others that lost its program",
    },
    {
      affected: ["."],
      compared: false,
      isExcluded: true,
      roots: [],
      shape: "the configuration excludes",
    },
  ])(
    "covers a root $shape: $compared",
    async ({
      affected = [],
      compared,
      deleted = [],
      isExcluded = false,
      ownConfiguration = false,
      roots,
    }) => {
      stubBranch(affected, deleted);
      built
        .mock(ConfigurationService)
        .hasProjectConfiguration.mockReturnValue(ownConfiguration);
      built.mock(TracedProjectsService).select.mockReturnValue(
        createMock<TracedProjects>({
          fileFilter: { isExcluded: () => isExcluded },
          startingProjects: roots.map((root) =>
            createMock<WorkspaceProject>({ root }),
          ),
        }),
      );

      await expect(built.instance.list(ARGUMENTS)).resolves.toMatchObject({
        directories: compared ? ["."] : [],
      });
    },
  );
});
