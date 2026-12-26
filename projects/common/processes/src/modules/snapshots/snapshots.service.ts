import {
  closeSync,
  constants,
  cpSync,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readlinkSync,
  rmSync,
} from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import { LinksService } from "./modules/links/links.service";
import { ScratchService } from "./modules/scratch/scratch.service";
import {
  CHECKOUT_ARGUMENTS,
  DELETION_ARGUMENTS,
  DIFF_ARGUMENTS,
  GIT_LOCATION_VARIABLES,
  GIT_SETTINGS,
  HeadNotCheckedOutError,
  INDEX_COMMANDS,
  MAXIMUM_OUTPUT_BYTES,
  NoSharedCommitError,
  NotARepositoryError,
  SUBMODULE_MODE,
  UnknownRevisionError,
} from "./snapshots.constants";

import type { ExecutionResult } from "../execution/execution.types";
import type { LinkArguments } from "./modules/links/links.types";
import type {
  Branch,
  ChangedFile,
  CompareArguments,
  Deletions,
  GitArguments,
  Snapshot,
} from "./snapshots.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads both sides of a branch through git into temporary folders, never touching the repository's index or files.
 */
@Injectable()
/* v8 ignore stop */
export class SnapshotsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly linksService: LinksService,
    private readonly scratchService: ScratchService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds the file a `--raw` record names, and says how many fields it took. */
  private addFile(
    files: Map<string, ChangedFile>,
    [header = "", ...paths]: string[],
  ): number {
    const status = header.split(" ")[4] ?? "";
    const count = status.startsWith("R") ? 2 : 1;
    const [first = "", last = first] = paths.slice(0, count);

    files.set(last, {
      after: status === "D" ? undefined : last,
      before: status === "A" ? undefined : first,
      edits: 0,
    });

    return count + 1;
  }

  /** Fills in each file's edits from the `--numstat` records, which follow `--raw`'s. */
  private countEdits(files: Map<string, ChangedFile>, records: string[]): void {
    let position = 0;

    // Counts and a path, or for a rename an empty path and then both.
    for (let record = records[0]; record; record = records[position]) {
      const [added, removed, ...rest] = record.split("\t");
      const name = rest.join("\t");
      const file = files.get(name || (records[position + 2] ?? ""));

      if (file) {
        // A binary file's counts are both `-`.
        file.edits = added === "-" ? 0 : Number(added) + Number(removed);
      }

      position += name ? 1 : 3;
    }
  }

  /** The files two trees differ in. */
  private diff(root: string, before: string, after: string): ChangedFile[] {
    const records = this.git({
      args: [...DIFF_ARGUMENTS, before, after],
      directory: root,
    }).split("\0");
    const files = new Map<string, ChangedFile>();
    let position = 0;

    // `--raw` records come first: a header, then one path, or two for a rename.
    while (records[position]?.startsWith(":")) {
      position += this.addFile(files, records.slice(position, position + 3));
    }

    this.countEdits(files, records.slice(position));

    return [...files.values()];
  }

  /** The commit both sides grew from. */
  private findMergeBase(
    root: string,
    sides: { base: [string, string]; head: [string, string] },
  ): string {
    const [baseName, baseCommit] = sides.base;
    const [headName, headCommit] = sides.head;
    const args = ["merge-base", baseCommit, headCommit];
    const result = this.run({ args, directory: root });

    if (result.status === 1 && result.failure === undefined) {
      throw new NoSharedCommitError(baseName, headName);
    }

    return this.execution.requireSuccess(result, `git ${args[0]}`).trim();
  }

  /** The root of the working tree holding a folder. */
  private findRoot(workingDirectory: string): string {
    const result = this.run({
      args: ["rev-parse", "--show-toplevel"],
      directory: workingDirectory,
    });

    // 128 is git refusing; anything else, such as a missing git, is not.
    if (result.status === 128) {
      throw new NotARepositoryError(
        workingDirectory,
        new Error(result.stderr.trim()),
      );
    }

    return this.execution
      .requireSuccess(result, "git rev-parse")
      .replace(/\n$/, "");
  }

  /** Runs git and returns what it printed, throwing unless it exits 0. */
  private git(args: GitArguments): string {
    return this.execution.requireSuccess(
      this.run(args),
      `git ${args.args.join(" ")}`,
    );
  }

  /** Whether the repository has a local branch of this name. */
  private hasBranch(root: string, name: string): boolean {
    const args = ["show-ref", "--verify", "--quiet", `refs/heads/${name}`];

    const result = this.run({ args, directory: root });

    // 1 is git saying there is none; a git that failed says nothing.
    if (result.status === 1 && result.failure === undefined) {
      return false;
    }

    this.execution.requireSuccess(result, "git show-ref");

    return true;
  }

  /** Where a link points; `undefined` for anything else. */
  private readTarget(location: string): string | undefined {
    try {
      return readlinkSync(location);
    } catch {
      // Whatever else it is, or is not, opening it will say.
      return undefined;
    }
  }

  /** The commit a ref names. A leading `-` would read as an option. */
  private resolveCommit(root: string, reference: string): string {
    if (reference.startsWith("-")) {
      throw new UnknownRevisionError(reference);
    }

    const result = this.run({
      args: ["rev-parse", "--verify", "--quiet", `${reference}^{commit}`],
      directory: root,
    });

    if (result.status !== 0 && result.failure === undefined) {
      throw new UnknownRevisionError(reference);
    }

    return this.execution.requireSuccess(result, "git rev-parse").trim();
  }

  /** The head commit, the base's name, and where the head left it. */
  private resolveSides(
    root: string,
    { base, head = "HEAD" }: Omit<CompareArguments, "prefix">,
  ): { baseName: string; headCommit: string; mergeBase: string } {
    const baseName =
      base ?? (this.hasBranch(root, "main") ? "main" : "origin/main");
    const baseCommit = this.resolveCommit(root, baseName);
    const headCommit = this.resolveCommit(root, head);
    const mergeBase = this.findMergeBase(root, {
      base: [baseName, baseCommit],
      head: [head, headCommit],
    });

    return { baseName, headCommit, mergeBase };
  }

  /** Runs git with an argument list, never a shell. Never throws. */
  private run({ args, directory, index }: GitArguments): ExecutionResult {
    const environment = this.execution.readEnvironmentWithout(
      GIT_LOCATION_VARIABLES,
    );

    return this.execution.execute(
      ["git", "-C", directory, ...GIT_SETTINGS, ...args],
      {
        env: {
          ...environment,
          // Else `add` has git refresh, and so rewrite, each submodule's own index.
          GIT_OPTIONAL_LOCKS: "0",
          // Writing a side out must not download into the repository.
          GIT_LFS_SKIP_SMUDGE: "1",
          ...(index === undefined ? {} : { GIT_INDEX_FILE: index }),
        },
        maxBuffer: MAXIMUM_OUTPUT_BYTES,
        replaceEnvironment: true,
      },
    );
  }

  /** Writes a commit or tree out as plain files under `directory`. */
  private writeSnapshot(
    root: string,
    tree: string,
    directory: string,
  ): Snapshot {
    const index = `${directory}.index`;

    mkdirSync(directory);
    this.git({ args: ["read-tree", tree], directory: root, index });
    this.git({
      args: [...CHECKOUT_ARGUMENTS, `--prefix=${directory}/`],
      directory: root,
      index,
    });

    const paths = this.git({
      args: ["ls-tree", "-r", "-z", "--full-tree", tree],
      directory: root,
    })
      .split("\0")
      .filter((entry) => entry !== "" && !entry.startsWith(SUBMODULE_MODE))
      .map((entry) => entry.slice(entry.indexOf("\t") + 1))
      .toSorted();

    return { directory, paths };
  }

  /**
   * The tree a commit of everything in the working tree would hold, built on a copy of the index.
   */
  private writeWorkingTree(
    root: string,
    head: string,
    scratch: string,
  ): string {
    const index = path.join(scratch, "working.index");
    const own = path.resolve(
      root,
      this.git({
        args: ["rev-parse", "--git-path", "index"],
        directory: root,
      }).replace(/\n$/, ""),
    );

    if (existsSync(own)) {
      // The timestamp is how git spots a file edited in the second it was staged.
      cpSync(own, index, { preserveTimestamps: true });
    } else {
      this.git({ args: ["read-tree", head], directory: root, index });
    }

    // `--sparse` takes in new files outside a sparse checkout instead of failing.
    this.git({ args: ["add", "--all", "--sparse"], directory: root, index });

    return this.git({ args: ["write-tree"], directory: root, index }).trim();
  }

  // 🌎 Public Methods

  /**
   * The base ref and files deleted since the branch left it, renamed ones included. Refuses a head that is not checked out.
   */
  listDeletions(args: Omit<CompareArguments, "prefix">): Deletions {
    const root = this.findRoot(args.workingDirectory);
    const { baseName, headCommit, mergeBase } = this.resolveSides(root, args);

    // A caller takes its projects from the checked-out files, so it could miss one.
    if (
      args.head !== undefined &&
      headCommit !== this.resolveCommit(root, "HEAD")
    ) {
      throw new HeadNotCheckedOutError(args.head);
    }

    const deleted = this.git({
      args: [
        ...DELETION_ARGUMENTS,
        mergeBase,
        ...(args.head === undefined ? [] : [headCommit]),
      ],
      directory: args.workingDirectory,
    })
      .split("\0")
      .filter((file) => file !== "");

    return { base: baseName, deleted };
  }

  /**
   * Writes out the branch and the point where it left `base` into temporary folders named from `prefix`, which the caller gives back to `remove`.
   */
  open(args: CompareArguments): Branch {
    const root = this.findRoot(args.workingDirectory);
    const { headCommit, mergeBase } = this.resolveSides(root, args);
    // Resolved first, so no failure can leave a folder behind.
    const scratch = this.scratchService.create(args.prefix);

    try {
      const tree =
        args.head === undefined
          ? this.writeWorkingTree(root, headCommit, scratch)
          : headCommit;

      const files = this.diff(root, mergeBase, tree);
      const renames = new Map(
        files.flatMap(({ after, before }) =>
          before && after ? [[before, after] as const] : [],
        ),
      );

      return {
        after: this.writeSnapshot(root, tree, path.join(scratch, "after")),
        before: this.writeSnapshot(
          root,
          mergeBase,
          path.join(scratch, "before"),
        ),
        files,
        renames,
        root,
      };
    } catch (error: unknown) {
      rmSync(scratch, { force: true, recursive: true });

      throw error;
    }
  }

  /**
   * Makes a side ready to run: a repository of its own, so its tools ignore the checkout around it, then the installed links.
   */
  prepare({ directory, root }: LinkArguments): void {
    const environment = this.execution.readEnvironmentWithout(
      GIT_LOCATION_VARIABLES,
    );

    for (const command of INDEX_COMMANDS) {
      this.execution.requireSuccess(
        this.execution.execute(["git", "-C", directory, ...command], {
          env: environment,
          replaceEnvironment: true,
        }),
        `git ${command.join(" ")}`,
      );
    }

    // Linked last, so no link is among the repository's files.
    this.linksService.link({ directory, root });
  }

  /**
   * What a side holds at a path: a file's bytes, or `link to` where a link points, never followed. Anything else is `undefined`.
   */
  readEntry(directory: string, filePath: string): Buffer | string | undefined {
    const location = path.join(directory, filePath);
    let descriptor: number;

    // Windows has no flag against following a link, so there ask for a target first.
    const target =
      "O_NOFOLLOW" in constants ? undefined : this.readTarget(location);

    if (target !== undefined) {
      return `link to ${target}`;
    }

    // Opened once, so what was asked about is what gets read.
    try {
      descriptor = openSync(
        location,
        constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
      );
    } catch (error: unknown) {
      const code = error instanceof Error && "code" in error && error.code;

      if (code === "ELOOP") {
        return `link to ${readlinkSync(location)}`;
      }

      if (code === "ENOENT" || code === "ENOTDIR") {
        return undefined;
      }

      throw error;
    }

    try {
      return fstatSync(descriptor).isFile()
        ? readFileSync(descriptor)
        : undefined;
    } finally {
      closeSync(descriptor);
    }
  }

  /** Deletes the folders `open` wrote both sides into. */
  remove({ after }: Branch): void {
    rmSync(path.dirname(after.directory), { force: true, recursive: true });
  }
}
