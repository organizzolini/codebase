import { execFileSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  GIT_LOCATION_VARIABLES,
  NoSharedCommitError,
  NotARepositoryError,
  UnknownRevisionError,
} from "./snapshots.constants";
import { SnapshotsService } from "./snapshots.service";

import type { Branch, ChangedFile } from "./snapshots.types";

/** Ten lines, so a rename with one edited line still reads as a rename. */
const LINES = "one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\n";

/** A reader for tests that only care whether the comparison succeeds. */
const readRoot = (branch: Branch): string => branch.root;

/** Commits everything in the working tree. */
function commit(directory: string): void {
  git(directory, "add", "--all");
  git(directory, "commit", "--allow-empty", "--message", "change");
}

/** Compares a repository's branch with `main` and reads what came back. */
async function compare<Result>(
  workingDirectory: string,
  read: (branch: Branch) => Result,
  head?: string,
): Promise<Result> {
  const { instance } = await buildTestingModule(SnapshotsService);

  const branch = instance.open({ base: "main", head, workingDirectory });

  try {
    return read(branch);
  } finally {
    instance.remove(branch);
  }
}

/** A repository whose `main` holds `files`, checked out on a branch off it. */
function createRepository(files: Record<string, string>): string {
  const root = createTemporaryDirectory("snapshots");

  git(root, "init", "--initial-branch", "main");
  git(root, "config", "user.name", "Test");
  git(root, "config", "user.email", "test@example.com");
  git(root, "config", "commit.gpgsign", "false");
  writeFileTree(root, files);
  commit(root);
  git(root, "switch", "--create", "branch");

  return root;
}

/** Runs git in a test repository, clear of the variables a hook would set. */
function git(directory: string, ...args: string[]): string {
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !GIT_LOCATION_VARIABLES.has(name),
    ),
  );

  return execFileSync("git", ["-C", directory, ...args], {
    encoding: "utf8",
    env: environment,
    stdio: "pipe",
  });
}

/** The changed files, ordered by whichever path each has. */
async function listChanges(
  root: string,
  head?: string,
): Promise<ChangedFile[]> {
  const files = await compare(root, (branch) => branch.files, head);

  return files.toSorted((left, right) =>
    String(left.after ?? left.before).localeCompare(
      String(right.after ?? right.before),
    ),
  );
}

describe(`${SnapshotsService.name} over a real repository`, () => {
  it("maps each renamed file's path before to its path now", async () => {
    expect.hasAssertions();

    const root = createRepository({ "moved.txt": LINES, "stays.txt": LINES });
    renameSync(path.join(root, "moved.txt"), path.join(root, "there.txt"));

    await expect(
      compare(root, ({ renames }) => renames),
    ).resolves.toStrictEqual(new Map([["moved.txt", "there.txt"]]));
  });

  it.each([
    { head: undefined, side: "the working tree" },
    { head: "branch", side: "a commit" },
  ])("lists what changed against $side", async ({ head }) => {
    expect.hasAssertions();

    const root = createRepository({
      "deleted.txt": "gone\nsoon\n",
      "edited.txt": LINES,
      "moved.txt": `moved\n${LINES}`,
      "rewritten.txt": `rewritten\n${LINES}`,
    });
    writeFileSync(path.join(root, "created.txt"), "new\n");
    writeFileSync(path.join(root, "edited.txt"), LINES.replace("one", "1"));
    rmSync(path.join(root, "deleted.txt"));
    renameSync(path.join(root, "moved.txt"), path.join(root, "there.txt"));
    renameSync(path.join(root, "rewritten.txt"), path.join(root, "new.txt"));
    writeFileSync(
      path.join(root, "new.txt"),
      `rewritten\n${LINES}`.replace("two", "2"),
    );

    if (head) {
      commit(root);
    }

    await expect(listChanges(root, head)).resolves.toStrictEqual([
      { after: "created.txt", before: undefined, edits: 1 },
      { after: undefined, before: "deleted.txt", edits: 2 },
      { after: "edited.txt", before: "edited.txt", edits: 2 },
      { after: "new.txt", before: "rewritten.txt", edits: 2 },
      { after: "there.txt", before: "moved.txt", edits: 0 },
    ]);
  });

  it("writes both sides out as plain files", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a/b.txt": "before\n", "c.txt": "c\n" });
    writeFileSync(path.join(root, "a/b.txt"), "after\n");

    const sides = await compare(root, ({ after, before, root: found }) => ({
      after: readFileSync(path.join(after.directory, "a/b.txt"), "utf8"),
      before: readFileSync(path.join(before.directory, "a/b.txt"), "utf8"),
      found,
      paths: [before.paths, after.paths],
    }));

    expect(sides).toStrictEqual({
      after: "after\n",
      before: "before\n",
      found: root,
      paths: [
        ["a/b.txt", "c.txt"],
        ["a/b.txt", "c.txt"],
      ],
    });
  });

  it("leaves out what the base gained after the branch left it", async () => {
    expect.hasAssertions();

    const root = createRepository({ "shared.txt": "shared\n" });
    git(root, "switch", "main");
    writeFileTree(root, { "newer.txt": "newer\n" });
    commit(root);
    git(root, "switch", "branch");
    writeFileTree(root, { "own.txt": "own\n" });
    commit(root);

    const sides = await compare(root, ({ before, files }) => ({
      before: before.paths,
      files,
    }));

    expect(sides).toStrictEqual({
      before: ["shared.txt"],
      files: [{ after: "own.txt", before: undefined, edits: 1 }],
    });
  });

  it("counts untracked files, not ignored ones, and changes nothing", async () => {
    expect.hasAssertions();

    const root = createRepository({
      ".gitignore": "ignored.txt\n",
      "tracked.txt": "tracked\n",
    });
    writeFileTree(root, {
      "ignored.txt": "ignored\n",
      "staged.txt": "staged\n",
      "untracked.txt": "untracked\n",
    });
    git(root, "add", "staged.txt");
    writeFileSync(path.join(root, "tracked.txt"), "edited\n");
    const status = git(root, "status", "--porcelain");
    const index = readFileSync(path.join(root, ".git/index"));

    const paths = await compare(root, ({ after }) => after.paths);

    expect(paths).toStrictEqual([
      ".gitignore",
      "staged.txt",
      "tracked.txt",
      "untracked.txt",
    ]);
    expect(readFileSync(path.join(root, ".git/index"))).toStrictEqual(index);
    expect(git(root, "status", "--porcelain")).toStrictEqual(status);
  });

  it("sees a file edited in the same second it was staged", async () => {
    expect.hasAssertions();

    const root = createRepository({});
    const file = path.join(root, "racy.txt");
    const moment = new Date("2020-01-01T00:00:00Z");
    git(root, "config", "core.trustctime", "false");
    git(root, "config", "core.checkStat", "minimal");
    writeFileSync(file, "a\n");
    utimesSync(file, moment, moment);
    commit(root);
    utimesSync(path.join(root, ".git/index"), moment, moment);
    writeFileSync(file, "b\n");
    utimesSync(file, moment, moment);

    await expect(
      compare(root, ({ after }) =>
        readFileSync(path.join(after.directory, "racy.txt"), "utf8"),
      ),
    ).resolves.toBe("b\n");
  });

  it("reads unusual file names", async () => {
    expect.hasAssertions();

    const names = ['a "quoted" name.txt', "tab\there.txt", "é and space.txt"];
    const root = createRepository({});
    git(root, "config", "core.quotePath", "true");
    writeFileTree(root, Object.fromEntries(names.map((name) => [name, "x\n"])));

    const sides = await compare(root, ({ after, files }) => ({
      files: files.map((file) => file.after).toSorted(),
      paths: after.paths,
    }));

    expect(sides).toStrictEqual({
      files: names.toSorted(),
      paths: names.toSorted(),
    });
  });

  it("counts no lines for a binary file", async () => {
    expect.hasAssertions();

    const root = createRepository({ "binary.bin": "\0before" });
    writeFileSync(path.join(root, "binary.bin"), "\0after");

    await expect(listChanges(root)).resolves.toStrictEqual([
      { after: "binary.bin", before: "binary.bin", edits: 0 },
    ]);
  });

  it("keeps a symbolic link a link", async () => {
    expect.hasAssertions();

    const root = createRepository({ "target.txt": "target\n" });
    symlinkSync("target.txt", path.join(root, "link"));

    const side = await compare(root, ({ after }) => ({
      isLink: lstatSync(path.join(after.directory, "link")).isSymbolicLink(),
      paths: after.paths,
      target: readlinkSync(path.join(after.directory, "link")),
    }));

    expect(side).toStrictEqual({
      isLink: true,
      paths: ["link", "target.txt"],
      target: "target.txt",
    });
  });

  it("lists a submodule's change but no file for it", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    const pinned = git(root, "rev-parse", "HEAD").trim();
    mkdirSync(path.join(root, "module"));
    git(
      root,
      "update-index",
      "--add",
      "--cacheinfo",
      `160000,${pinned},module`,
    );
    git(root, "commit", "--message", "submodule");

    const side = await compare(root, ({ after, files }) => ({
      files,
      paths: after.paths,
    }));

    expect(side).toStrictEqual({
      files: [{ after: "module", before: undefined, edits: 1 }],
      paths: ["a.txt"],
    });
  });

  it("leaves an initialized submodule's index alone", async () => {
    expect.hasAssertions();

    const library = createRepository({ "inner.txt": "inner\n" });
    const root = createRepository({ "a.txt": "a\n" });
    git(
      root,
      "-c",
      "protocol.file.allow=always",
      "submodule",
      "add",
      library,
      "module",
    );
    commit(root);
    const index = path.join(root, ".git/modules/module/index");
    const later = new Date("2040-01-01T00:00:00Z");
    utimesSync(path.join(root, "module/inner.txt"), later, later);
    const bytes = readFileSync(index);

    await compare(root, readRoot);

    expect(readFileSync(index)).toStrictEqual(bytes);
  });

  it("reads the whole repository from a folder inside it", async () => {
    expect.hasAssertions();

    const root = createRepository({ "inside/a.txt": "a\n" });
    writeFileTree(root, { "outside.txt": "outside\n" });

    const sides = await compare(
      path.join(root, "inside"),
      ({ after, root: found }) => ({
        found,
        paths: after.paths,
      }),
    );

    expect(sides).toStrictEqual({
      found: root,
      paths: ["inside/a.txt", "outside.txt"],
    });
  });

  it("reads a linked worktree through its own index", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    const worktree = path.join(createTemporaryDirectory("worktree"), "linked");
    git(root, "worktree", "add", "-b", "other", worktree);
    writeFileTree(worktree, { "linked.txt": "linked\n" });
    git(worktree, "add", "linked.txt");

    await expect(listChanges(worktree)).resolves.toStrictEqual([
      { after: "linked.txt", before: undefined, edits: 1 },
    ]);
  });

  it("reads a repository that has no index", async () => {
    expect.hasAssertions();

    const root = createRepository({
      ".gitignore": "kept.txt\n",
      "a.txt": "a\n",
    });
    writeFileTree(root, { "kept.txt": "tracked although ignored\n" });
    git(root, "add", "--force", "kept.txt");
    git(root, "commit", "--message", "kept");
    git(root, "switch", "main");
    git(root, "merge", "branch");
    git(root, "switch", "branch");
    rmSync(path.join(root, ".git/index"));

    await expect(listChanges(root)).resolves.toStrictEqual([]);
    expect(existsSync(path.join(root, ".git/index"))).toBe(false);
  });

  it("keeps files a sparse checkout left out, and takes in new ones", async () => {
    expect.hasAssertions();

    const root = createRepository({ "in/a.txt": "a\n", "out/b.txt": "b\n" });
    git(root, "sparse-checkout", "set", "in");
    writeFileTree(root, { "out/new.txt": "new\n" });

    const sides = await compare(root, ({ after, files }) => ({
      files,
      paths: after.paths,
    }));

    expect(sides).toStrictEqual({
      files: [{ after: "out/new.txt", before: undefined, edits: 1 }],
      paths: ["in/a.txt", "out/b.txt", "out/new.txt"],
    });
  });

  it("answers the same whatever the person has configured", async () => {
    expect.hasAssertions();

    const root = createRepository({ "moved.txt": LINES });
    renameSync(path.join(root, "moved.txt"), path.join(root, "there.txt"));
    git(root, "config", "core.autocrlf", "true");
    git(root, "config", "core.safecrlf", "true");
    git(root, "config", "core.splitIndex", "true");
    git(root, "config", "diff.renames", "false");
    git(root, "config", "diff.renameLimit", "1");
    git(root, "config", "diff.external", "false");

    const sides = await compare(root, ({ after, files }) => ({
      contents: readFileSync(path.join(after.directory, "there.txt"), "utf8"),
      files,
    }));

    expect(sides).toStrictEqual({
      contents: LINES,
      files: [{ after: "there.txt", before: "moved.txt", edits: 0 }],
    });
    expect(
      readdirSync(path.join(root, ".git")).filter((name) =>
        name.startsWith("sharedindex"),
      ),
    ).toStrictEqual([]);
  });

  it("runs none of the person's hooks", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    const hook = path.join(root, ".git/hooks/post-index-change");
    writeFileSync(hook, `#!/bin/sh\ntouch "${root}/.git/ran"\n`);
    chmodSync(hook, 0o755);
    writeFileTree(root, { "b.txt": "b\n" });

    await compare(root, readRoot);

    expect(existsSync(path.join(root, ".git/ran"))).toBe(false);
  });

  it("asks about the folder given, not what a git hook points at", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    const other = createRepository({ "other.txt": "other\n" });
    overrideEnvironment({
      GIT_DIR: path.join(other, ".git"),
      GIT_INDEX_FILE: path.join(other, ".git/index"),
      GIT_WORK_TREE: other,
    });

    const paths = await compare(root, ({ after }) => after.paths);

    expect(paths).toStrictEqual(["a.txt"]);
  });

  it("removes both folders when their reader throws", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    const directories: string[] = [];

    await expect(
      compare(root, ({ after, before }) => {
        directories.push(after.directory, before.directory);
        throw new Error("reader failed");
      }),
    ).rejects.toThrow("reader failed");
    expect(directories).toHaveLength(2);
    expect(
      directories.filter((directory) => existsSync(directory)),
    ).toStrictEqual([]);
  });

  it("leaves no folder behind when a side cannot be written out", async () => {
    expect.hasAssertions();

    const root = createRepository({
      ".gitattributes": "*.txt filter=refuse\n",
      "a.txt": "a\n",
    });
    git(root, "config", "filter.refuse.clean", "cat");
    git(root, "config", "filter.refuse.smudge", "false");
    git(root, "config", "filter.refuse.required", "true");
    const temporary = createTemporaryDirectory("scratch");
    overrideEnvironment({ TMPDIR: temporary });

    await expect(compare(root, readRoot)).rejects.toThrow("a.txt");
    expect(readdirSync(temporary)).toStrictEqual([]);
  });

  it.each(["missing", "-main", "main:a.txt"])(
    "refuses %s, which names no commit",
    async (ref) => {
      expect.hasAssertions();

      const root = createRepository({ "a.txt": "a\n" });
      const failure = compare(root, readRoot, ref);

      await expect(failure).rejects.toThrow(UnknownRevisionError);
      await expect(failure).rejects.toThrow(`git fetch origin ${ref}`);
    },
  );

  it("says how to get the history two commits do not share", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    git(root, "switch", "--orphan", "unrelated");
    commit(root);
    const failure = compare(root, readRoot);

    await expect(failure).rejects.toThrow(NoSharedCommitError);
    await expect(failure).rejects.toThrow("git fetch --unshallow");
  });

  it("names a folder that is in no repository", async () => {
    expect.hasAssertions();

    const directory = createTemporaryDirectory("outside");
    const failure = compare(directory, readRoot);

    await expect(failure).rejects.toThrow(NotARepositoryError);
    await expect(failure).rejects.toMatchObject({
      cause: expect.any(Error) as unknown,
      message: `${directory} is not inside a git repository.`,
    });
  });

  it("does not blame the folder when git cannot be run", async () => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    overrideEnvironment({ PATH: "" });

    await expect(compare(root, readRoot)).rejects.toThrow("ENOENT");
  });

  describe("reading an entry of a side", () => {
    it.each([
      ["a file's bytes", "a.txt", Buffer.from("a\n")],
      ["where a link points, unfollowed", "link", "link to a.txt"],
      ["where a dangling link points", "dangling", "link to nowhere"],
      ["nothing for a folder", "folder", undefined],
      ["nothing for a missing path", "missing", undefined],
      ["nothing for a path through a file", "a.txt/inside", undefined],
    ])("returns %s", async (_, filePath, expected) => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("entry");
      writeFileTree(directory, { "a.txt": "a\n", "folder/b.txt": "b\n" });
      symlinkSync("a.txt", path.join(directory, "link"));
      symlinkSync("nowhere", path.join(directory, "dangling"));
      const { instance } = await buildTestingModule(SnapshotsService);

      expect(instance.readEntry(directory, filePath)).toStrictEqual(expected);
    });

    it("raises what is no question of what the path holds", async () => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("entry");
      const { instance } = await buildTestingModule(SnapshotsService);

      expect(() => instance.readEntry(directory, "a".repeat(5000))).toThrow(
        "ENAMETOOLONG",
      );
    });
  });

  describe("what interrupted runs left", () => {
    /** A temporary folder holding entries last written `days` ago. */
    function temporaryFolder(entries: Record<string, number>): string {
      const temporary = createTemporaryDirectory("temporary");

      for (const [name, days] of Object.entries(entries)) {
        const folder = path.join(temporary, name);
        const then = new Date(Date.now() - days * 86_400_000);
        writeFileTree(folder, { "after/a.txt": "a\n" });
        utimesSync(folder, then, then);
      }

      return temporary;
    }

    it("removes its own day-old folders and nothing else", async () => {
      expect.hasAssertions();

      const root = createRepository({ "a.txt": "a\n" });
      const temporary = temporaryFolder({
        "another-tool-old": 3,
        "codometer-changes-fresh": 0,
        "codometer-changes-old": 2,
      });
      const elsewhere = temporaryFolder({ "codometer-changes-target": 3 });
      const link = path.join(temporary, "codometer-changes-link");
      symlinkSync(path.join(elsewhere, "codometer-changes-target"), link);
      overrideEnvironment({ TMPDIR: temporary });

      await compare(root, readRoot);

      expect(readdirSync(temporary).toSorted()).toStrictEqual([
        "another-tool-old",
        "codometer-changes-fresh",
        "codometer-changes-link",
      ]);
      expect(
        readdirSync(path.join(elsewhere, "codometer-changes-target")),
      ).toStrictEqual(["after"]);
    });
  });
});
