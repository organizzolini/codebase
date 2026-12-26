import { existsSync } from "node:fs";

import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NxService, SnapshotsService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HeadNotCheckedOutError } from "./affected-projects.constants";
import { AffectedProjectsService } from "./affected-projects.service";

import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type * as FileSystemHelpers from "@codebase/testing/file-system";

vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

const MOCKS = [ConfigurationService, NxService, SnapshotsService];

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
    built.mock(SnapshotsService).listDeletions.mockReturnValue({
      base: "origin/main",
      deleted,
      isHeadCheckedOut: true,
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
    expect(built.mock(SnapshotsService).listDeletions).toHaveBeenCalledWith({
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
    built.mock(SnapshotsService).listDeletions.mockReturnValue({
      base: "origin/main",
      deleted: [],
      isHeadCheckedOut: false,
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
});
