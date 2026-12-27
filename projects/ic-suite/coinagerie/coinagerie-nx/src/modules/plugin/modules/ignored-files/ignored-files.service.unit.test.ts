import { logger } from "@nx/devkit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";

import { IgnoredFilesService } from "./ignored-files.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";

/** What the IgnoredFilesService is built with. */
const DEPENDENCIES = { providers: [ExecutionService] };

describe(IgnoredFilesService, () => {
  let service: IgnoredFilesService;
  let workspace: FakeWorkspace | undefined;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      IgnoredFilesService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IgnoredFilesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(IgnoredFilesService);
  });

  it("lists what the ignore rules of any folder match, and nothing else", () => {
    workspace = createFakeWorkspace({
      ".gitignore": "*.local.md\n",
      "app/.gitignore": "/words.md\n!kept.local.md\n",
    });
    const files = [
      "app/words.md",
      "app/a b.local.md",
      "app/kept.local.md",
      "lib/words.md",
    ];

    expect([...service.list(files, workspace.root)]).toStrictEqual([
      "app/words.md",
      "app/a b.local.md",
    ]);
    expect(service.list(["lib/words.md"], workspace.root).size).toBe(0);
  });

  it("asks nothing for no files", () => {
    const execute = vi.spyOn(ExecutionService.prototype, "execute");

    expect(service.list([], "/anywhere").size).toBe(0);
    expect(execute).not.toHaveBeenCalled();
  });

  it("lists nothing outside a repository", () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    expect(
      service.list(["words.md"], createTemporaryDirectory("no-repository"))
        .size,
    ).toBe(0);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ["refuses", { status: 128, stderr: "fatal: beyond a symbolic link\n" }],
    [
      "never starts",
      { failure: { message: "spawn git ENOENT" }, status: 1, stderr: "" },
    ],
  ])("lists every file, and says why, when git %s", (_case, answer) => {
    vi.spyOn(ExecutionService.prototype, "execute").mockReturnValue({
      ...answer,
      stdout: "",
      timedOut: false,
    });
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    expect([...service.list(["words.md"], "/anywhere")]).toStrictEqual([
      "words.md",
    ]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/symbolic link$|ENOENT$/),
    );
  });
});
