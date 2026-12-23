import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, realpathSync, rmSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { UnknownRevisionError } from "./snapshots.constants";
import { SnapshotsService } from "./snapshots.service";

vi.mock("node:child_process", () => ({
  execFileSync: vi.fn<() => string>(() => "/repository\n"),
}));

vi.mock("node:fs", () => ({
  cpSync: vi.fn<() => void>(),
  existsSync: vi.fn<() => boolean>(() => false),
  lstatSync: vi.fn<() => object>(() => ({
    isDirectory: () => true,
    mtimeMs: 0,
  })),
  mkdirSync: vi.fn<() => void>(),
  mkdtempSync: vi.fn<() => string>(),
  readdirSync: vi.fn<() => string[]>(() => []),
  realpathSync: vi.fn<() => string>(),
  rmSync: vi.fn<() => void>(),
}));

describe(SnapshotsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SnapshotsService);

    expect(instance).toBeInstanceOf(SnapshotsService);
  });

  it("refuses a ref that starts with a dash before git reads it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);

    expect(() =>
      instance.open({
        base: "--upload-pack=x",
        head: undefined,
        workingDirectory: "/r",
      }),
    ).toThrow(UnknownRevisionError);
    expect(JSON.stringify(vi.mocked(execFileSync).mock.calls)).not.toContain(
      "--upload-pack",
    );
  });

  it("creates no folder when the temporary directory cannot be resolved", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    vi.mocked(realpathSync).mockImplementation(() => {
      throw new Error("unresolvable");
    });

    expect(() =>
      instance.open({
        base: "main",
        head: undefined,
        workingDirectory: "/r",
      }),
    ).toThrow("unresolvable");
    expect(mkdtempSync).not.toHaveBeenCalled();
  });

  it("removes its folder when writing a side fails halfway", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    vi.mocked(realpathSync).mockReturnValue("/scratch");
    vi.mocked(mkdtempSync).mockReturnValue("/scratch/changes");
    vi.mocked(execFileSync).mockImplementation((_command, args) => {
      if (args?.includes("write-tree")) {
        throw new Error("disk full");
      }

      return "/repository\n";
    });

    expect(() =>
      instance.open({ base: "main", head: undefined, workingDirectory: "/r" }),
    ).toThrow("disk full");
    expect(rmSync).toHaveBeenCalledWith("/scratch/changes", {
      force: true,
      recursive: true,
    });
  });

  it.each([
    ["a leftover cannot be removed", rmSync],
    ["the temporary folder cannot be listed", readdirSync],
  ])("runs all the same when %s", async (_, failing) => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    vi.mocked(realpathSync).mockReturnValue("/temporary");
    vi.mocked(mkdtempSync).mockReturnValue("/temporary/changes");
    vi.mocked(execFileSync).mockReturnValue("");
    vi.mocked(readdirSync).mockReturnValue([
      "codometer-changes-old",
    ] as unknown as ReturnType<typeof readdirSync>);
    vi.mocked(failing).mockImplementationOnce(() => {
      throw new Error("not permitted");
    });

    expect(() =>
      instance.open({
        base: "main",
        head: "main",
        workingDirectory: "/r",
      }),
    ).not.toThrow();
  });
});
