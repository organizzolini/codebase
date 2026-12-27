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
    built.mock(TracedProjectsService).searchesFolder.mockReturnValue(true);
    built.mock(TracedProjectsService).tracesRoot.mockReturnValue(true);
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
      optionalDirectories: [],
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

  // The comparison leaves a root out of each side that does not trace it.
  it.each([
    { affected: ["."], asked: true, isTraced: true, shape: "affected" },
    { asked: false, isTraced: true, shape: "traced and not affected" },
    // Nx names no project whose files are those of others now.
    { asked: true, isTraced: false, shape: "no longer traced, perhaps" },
    {
      asked: true,
      deleted: ["tsconfig.json"],
      isTraced: false,
      shape: "that lost its program",
    },
    { asked: false, isTraced: false, shape: "without a program" },
  ])(
    "asks about a root $shape: $asked",
    async ({ affected = [], asked, deleted = [], isTraced, shape }) => {
      stubBranch(affected, deleted);
      vi.mocked(existsSync).mockReturnValue(
        shape === "without a program" ? false : deleted.length === 0,
      );
      built.mock(TracedProjectsService).tracesRoot.mockReturnValue(isTraced);

      await expect(built.instance.list(ARGUMENTS)).resolves.toStrictEqual({
        base: "origin/main",
        directories: [],
        optionalDirectories: asked ? ["."] : [],
      });
    },
  );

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
