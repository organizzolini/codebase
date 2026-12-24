import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { UnknownRevisionError } from "./snapshots.constants";
import { SnapshotsService } from "./snapshots.service";

/** The names the temporary folder lists. */
const listing = vi.hoisted(() => vi.fn<() => string[]>(() => []));

/** What reading a link and opening a path give. */
const links = vi.hoisted(() => ({
  open: vi.fn<() => number>(() => 3),
  read: vi.fn<() => string>(),
}));

vi.mock("node:child_process", () => ({
  execFileSync: vi.fn<() => string>(() => "/repository\n"),
}));

// A system with no flag against following a link, as Windows is.
vi.mock("node:fs", () => ({
  closeSync: vi.fn<() => void>(),
  constants: { O_NONBLOCK: 2048, O_RDONLY: 0 },
  cpSync: vi.fn<() => void>(),
  existsSync: vi.fn<() => boolean>(() => false),
  fstatSync: vi.fn<() => object>(() => ({ isFile: () => true })),
  lstatSync: vi.fn<() => object>(() => ({
    isDirectory: () => true,
    mtimeMs: 0,
  })),
  mkdirSync: vi.fn<() => void>(),
  mkdtempSync: vi.fn<() => string>(),
  openSync: links.open,
  readdirSync: listing,
  readFileSync: vi.fn<() => string>(() => "bytes"),
  readlinkSync: links.read,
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
    ["the temporary folder cannot be listed", listing],
  ])("runs all the same when %s", async (_, failing) => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    vi.mocked(realpathSync).mockReturnValue("/temporary");
    vi.mocked(mkdtempSync).mockReturnValue("/temporary/changes");
    vi.mocked(execFileSync).mockReturnValue("");
    listing.mockReturnValue(["codometer-changes-old"]);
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

  it("gives a link's target unopened where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    links.read.mockReturnValueOnce("a.txt");

    expect(instance.readEntry("/side", "link")).toBe("link to a.txt");
    expect(links.open).not.toHaveBeenCalled();
  });

  it("opens what is no link where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    links.read.mockImplementationOnce(() => {
      throw new Error("not a link");
    });

    expect(instance.readEntry("/side", "a.txt")).toBe("bytes");
  });
});
