import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  FileChangesModule,
  FileChangesService,
  HeadNotCheckedOutError,
  NxModule,
  NxService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AffectedProjectsService } from "./affected-projects.service";

describe(AffectedProjectsService, () => {
  const nxService = createMock<NxService>();
  const fileChangesService = createMock<FileChangesService>();
  let service: AffectedProjectsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(AffectedProjectsService, {
      providers: [
        { provide: NxService, useValue: nxService },
        { provide: FileChangesService, useValue: fileChangesService },
      ],
    }));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    nxService.listAffected.mockReturnValue([
      { directory: "packages/library", name: "lib" },
      { directory: "packages/app", name: "app" },
    ]);
    fileChangesService.list.mockReturnValue({
      added: [],
      base: "origin/main",
      deleted: [
        "packages/lib/src/index.ts",
        "packages/lib/project.json",
        "packages/gone/package.json",
        "packages/gone/project.json",
        "packages/left/package.json",
        "package.json",
        "project.json",
      ],
      modified: [],
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AffectedProjectsService, {
      imports: [FileChangesModule, NxModule],
    });

    expect(instance).toBeInstanceOf(AffectedProjectsService);
  });

  it("lists the affected folders, and those whose project.json or package.json was deleted", () => {
    expect(
      service.list({ target: "compare", workspaceRoot: "/workspace" }),
    ).toStrictEqual({
      base: "origin/main",
      directories: ["packages/app", "packages/library"],
      formerDirectories: ["packages/gone", "packages/left", "packages/lib"],
    });
    expect(nxService.listAffected).toHaveBeenCalledWith({
      base: "origin/main",
      head: undefined,
      target: "compare",
    });
  });

  it("refuses a head that is not checked out, whose projects it cannot list", () => {
    fileChangesService.list.mockImplementationOnce(() => {
      throw new HeadNotCheckedOutError("other");
    });

    expect(() =>
      service.list({
        head: "other",
        target: "compare",
        workspaceRoot: "/workspace",
      }),
    ).toThrow("--head other is not the checked-out commit");
    expect(nxService.listAffected).not.toHaveBeenCalled();
  });
});
