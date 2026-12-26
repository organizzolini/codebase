import { mkdtempSync, realpathSync, rmSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../execution/execution.service";

import { LinksService } from "./modules/links/links.service";
import { ScratchService } from "./modules/scratch/scratch.service";
import { UnknownRevisionError } from "./snapshots.constants";
import { SnapshotsService } from "./snapshots.service";

import type { ExecutionResult } from "../execution/execution.types";
import type { MockInstance } from "vitest";

/** The names the temporary folder lists. */
const listing = vi.hoisted(() => vi.fn<() => string[]>(() => []));

/** What reading a link and opening a path give. */
const links = vi.hoisted(() => ({
  open: vi.fn<() => number>(() => 3),
  read: vi.fn<() => string>(),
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

/** The service, with git answered by a spy that says `/repository`. */
async function build(): Promise<{
  execute: MockInstance<ExecutionService["execute"]>;
  instance: SnapshotsService;
}> {
  const { instance, module } = await buildTestingModule(SnapshotsService, {
    providers: [ExecutionService, LinksService, ScratchService],
  });
  const execute = vi
    .spyOn(module.get(ExecutionService), "execute")
    .mockReturnValue(exited("/repository\n"));

  return { execute, instance };
}

/** What a command that exited gives. */
function exited(stdout: string, status = 0): ExecutionResult {
  return { status, stderr: "", stdout, timedOut: false };
}

describe(SnapshotsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SnapshotsService, {
      providers: [ExecutionService, LinksService, ScratchService],
    });

    expect(instance).toBeInstanceOf(SnapshotsService);
  });

  it("refuses a ref that starts with a dash before git reads it", async () => {
    expect.hasAssertions();

    const { execute, instance } = await build();

    expect(() =>
      instance.open({
        base: "--upload-pack=x",
        prefix: "tool-",
        workingDirectory: "/r",
      }),
    ).toThrow(UnknownRevisionError);
    expect(JSON.stringify(execute.mock.calls)).not.toContain("--upload-pack");
  });

  it("creates no folder when the temporary directory cannot be resolved", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    vi.mocked(realpathSync).mockImplementation(() => {
      throw new Error("unresolvable");
    });

    expect(() =>
      instance.open({
        base: "main",
        prefix: "tool-",
        workingDirectory: "/r",
      }),
    ).toThrow("unresolvable");
    expect(mkdtempSync).not.toHaveBeenCalled();
  });

  it("removes its folder when writing a side fails halfway", async () => {
    expect.hasAssertions();

    const { execute, instance } = await build();
    vi.mocked(realpathSync).mockReturnValue("/scratch");
    vi.mocked(mkdtempSync).mockReturnValue("/scratch/changes");
    execute.mockImplementation((command) =>
      command.includes("write-tree")
        ? { ...exited("", 128), stderr: "disk full" }
        : exited("/repository\n"),
    );

    expect(() =>
      instance.open({ base: "main", prefix: "tool-", workingDirectory: "/r" }),
    ).toThrow("disk full");
    expect(rmSync).toHaveBeenCalledWith("/scratch/changes", {
      force: true,
      recursive: true,
    });
  });

  it.each(["rev-parse", "merge-base"])(
    "raises what stopped %s from exiting, blaming no ref",
    async (step) => {
      expect.hasAssertions();

      const { execute, instance } = await build();
      execute.mockImplementation((command) =>
        command.includes(step)
          ? { ...exited("", 1), failure: { message: "killed" } }
          : exited("/repository\n"),
      );

      expect(() =>
        instance.open({
          base: "main",
          prefix: "tool-",
          workingDirectory: "/r",
        }),
      ).toThrow(/exited 1: killed/);
    },
  );

  it.each([
    ["git is killed", { failure: { message: "killed" }, status: 1 }],
    ["git refuses", { status: 128, stderr: "killed" }],
  ])(
    "never turns to origin/main when %s asking for main",
    async (_, answer) => {
      expect.hasAssertions();

      const { execute, instance } = await build();
      execute.mockImplementation((command) =>
        command.includes("show-ref")
          ? { ...exited(""), ...answer }
          : exited("/repository\n"),
      );

      expect(() =>
        instance.open({ prefix: "tool-", workingDirectory: "/r" }),
      ).toThrow(/git show-ref exited \d+: killed/);
      expect(JSON.stringify(execute.mock.calls)).not.toContain("origin/main");
    },
  );

  it("counts nothing for a file its listing never named", async () => {
    expect.hasAssertions();

    const { execute, instance } = await build();
    vi.mocked(realpathSync).mockReturnValue("/temporary");
    vi.mocked(mkdtempSync).mockReturnValue("/temporary/changes");
    // A header cut short, then counts for a file it never gave.
    execute.mockImplementation((command) =>
      command.includes("diff-tree")
        ? exited(":\0one.txt\u00001\t1\tunknown\u00000\t0\t\0")
        : exited(""),
    );

    const { files } = instance.open({
      base: "main",
      head: "main",
      prefix: "tool-",
      workingDirectory: "/r",
    });

    expect(files).toStrictEqual([
      { after: "one.txt", before: "one.txt", edits: 0 },
    ]);
  });

  it.each([
    ["a leftover cannot be removed", rmSync],
    ["the temporary folder cannot be listed", listing],
  ])("runs all the same when %s", async (_, failing) => {
    expect.hasAssertions();

    const { execute, instance } = await build();
    vi.mocked(realpathSync).mockReturnValue("/temporary");
    vi.mocked(mkdtempSync).mockReturnValue("/temporary/changes");
    execute.mockReturnValue(exited(""));
    listing.mockReturnValue(["tool-old123"]);
    vi.mocked(failing).mockImplementationOnce(() => {
      throw new Error("not permitted");
    });

    expect(() =>
      instance.open({
        base: "main",
        head: "main",
        prefix: "tool-",
        workingDirectory: "/r",
      }),
    ).not.toThrow();
  });

  it("gives a link's target unopened where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    links.read.mockReturnValueOnce("a.txt");

    expect(instance.readEntry("/side", "link")).toBe("link to a.txt");
    expect(links.open).not.toHaveBeenCalled();
  });

  it("opens what is no link where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    links.read.mockImplementationOnce(() => {
      throw new Error("not a link");
    });

    expect(instance.readEntry("/side", "a.txt")).toBe("bytes");
  });
});
