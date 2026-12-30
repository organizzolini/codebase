import { existsSync } from "node:fs";

import { FileFilterService, TracedProjectsService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  FileChangesService,
  HeadNotCheckedOutError,
  NxService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AffectedProjectsService } from "./affected-projects.service";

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
  FileChangesService,
  FileFilterService,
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
        exclude: ["fixtures"],
        excludeFrom: ["configuration/.callidescopeignore"],
        projectConfigurationPath: "callidescope.config.ts",
        projectTsconfigPath: "tsconfig.json",
      }),
      path: "/workspace/callidescope.config.ts",
    });
    built
      .mock(ConfigurationService)
      .requireProjectTsconfigPath.mockImplementation(String);
    stubExclusion(false);
    built.mock(TracedProjectsService).searchesFolder.mockReturnValue(true);
    built.mock(TracedProjectsService).tracesRoot.mockReturnValue(true);
    vi.mocked(existsSync).mockImplementation(
      (file) => !String(file).includes("unreadable"),
    );
  });

  /** Has the configuration exclude the root's program, or not. */
  function stubExclusion(isExcluded: boolean): void {
    built.mock(FileFilterService).buildFileFilter.mockReturnValue({
      isExcluded: () => isExcluded,
    });
  }

  /** Has Nx name these directories, and git these files. */
  function stubBranch(
    affected: string[],
    deleted: string[],
    changes: { added?: string[]; modified?: string[] } = {},
  ): void {
    built.mock(FileChangesService).list.mockReturnValue({
      added: [],
      base: "origin/main",
      deleted,
      modified: [],
      ...changes,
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
      optionalDirectories: [],
    });
    expect(built.mock(FileChangesService).list).toHaveBeenCalledWith({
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
    built.mock(FileChangesService).list.mockImplementationOnce(() => {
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

  /** The directories asked about beside the affected ones. */
  async function listOptional(): Promise<string[]> {
    const { optionalDirectories } = await built.instance.list(ARGUMENTS);

    return optionalDirectories;
  }

  it.each([
    { affected: ["."], expected: ["."] },
    { affected: [], expected: [] },
  ])(
    "asks about a traced root when Nx names it: $affected",
    async ({ affected, expected }) => {
      stubBranch(affected, [], { added: ["packages/new/tsconfig.json"] });

      await expect(listOptional()).resolves.toStrictEqual(expected);
    },
  );

  // The comparison leaves a root out of each side that does not trace it.
  it.each([
    { asked: false, files: { modified: ["README.md"] } },
    { asked: false, files: { modified: ["packages/a/tsconfig.json"] } },
    { asked: false, files: { modified: ["callidescope.config.ts"] } },
    { asked: false, files: { added: ["packages/a/callidescope.config.ts"] } },
    { asked: true, files: { added: ["packages/a/tsconfig.json"] } },
    { asked: true, files: { deleted: ["packages/a/tsconfig.json"] } },
    { asked: true, files: { deleted: ["tsconfig.json"] } },
    { asked: true, files: { added: ["callidescope.config.ts"] } },
    { asked: true, files: { deleted: ["callidescope.config.ts"] } },
    { asked: true, files: { modified: [ARGUMENTS.configurationPath] } },
    {
      asked: true,
      files: { modified: ["configuration/.callidescopeignore"] },
    },
  ])(
    "asks about an untraced root the branch may have changed: $asked for $files",
    async ({ asked, files }) => {
      const { deleted = [], ...changes }: Record<string, string[]> = files;
      built.mock(TracedProjectsService).tracesRoot.mockReturnValue(false);

      // Whether Nx names it changes nothing.
      for (const affected of [[], ["."]]) {
        stubBranch(affected, deleted, changes);

        await expect(listOptional()).resolves.toStrictEqual(asked ? ["."] : []);
      }
    },
  );

  it("asks about an excluded root only when what excludes it changed", async () => {
    built.mock(TracedProjectsService).tracesRoot.mockReturnValue(false);
    stubExclusion(true);
    stubBranch(["."], ["tsconfig.json"], {
      added: ["packages/a/tsconfig.json"],
    });

    await expect(listOptional()).resolves.toStrictEqual([]);

    stubBranch([], [], { modified: [ARGUMENTS.configurationPath] });

    await expect(listOptional()).resolves.toStrictEqual(["."]);
    expect(built.mock(FileFilterService).buildFileFilter).toHaveBeenCalledWith({
      exclude: ["fixtures"],
      excludeFrom: ["configuration/.callidescopeignore"],
      workspaceRoot: "/workspace",
    });
  });

  it("asks about no root that held a program on neither side", async () => {
    stubBranch(["."], [], { added: ["packages/a/tsconfig.json"] });
    built.mock(TracedProjectsService).tracesRoot.mockReturnValue(false);
    vi.mocked(existsSync).mockReturnValue(false);

    await expect(listOptional()).resolves.toStrictEqual([]);
  });

  it("leaves out a deleted program that no search for projects entered", async () => {
    stubBranch([], ["a/.storybook/tsconfig.json", "a/tsconfig.json"]);
    built
      .mock(TracedProjectsService)
      .searchesFolder.mockImplementation(({ folder }) => folder === "a");

    await expect(built.instance.list(ARGUMENTS)).resolves.toMatchObject({
      directories: ["a"],
    });
  });
});
