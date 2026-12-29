import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ignore from "ignore";

import { ExecutionService } from "../../../execution/execution.service";
import { GIT_LOCATION_VARIABLES } from "../../../snapshots/snapshots.constants";

import {
  CHECK_IGNORE_ARGUMENTS,
  NO_REPOSITORY,
  NX_IGNORE_FILENAME,
} from "./task-outputs.constants";

import type {
  DescribeOutputArguments,
  IgnoredFiles,
  TaskOutput,
} from "./task-outputs.types";

/**
 * Tells an Nx plugin how to declare the files a task writes, and which of them Nx never hashes, so that a cached task could restore an old one unseen.
 */
@Injectable()
export class TaskOutputsService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether a `.nxignore` from the root to the file's folder matches it. A deeper one's `!` is not heeded: that only leaves more uncached.
   */
  private isIgnoredByNx(file: string, workspaceRoot: string): boolean {
    const segments = file.split("/");

    return segments.some((_segment, depth) => {
      const rules = path.join(
        workspaceRoot,
        ...segments.slice(0, depth),
        NX_IGNORE_FILENAME,
      );

      return (
        existsSync(rules) &&
        ignore()
          .add(readFileSync(rules, "utf8"))
          .ignores(segments.slice(depth).join("/"))
      );
    });
  }

  /**
   * The files git ignores, asked at once. None outside a repository; every one when git cannot say.
   */
  private listIgnoredByGit(
    files: readonly string[],
    workspaceRoot: string,
  ): IgnoredFiles {
    const { failure, status, stderr, stdout } = this.execution.execute(
      ["git", "-C", workspaceRoot, ...CHECK_IGNORE_ARGUMENTS],
      {
        env: {
          ...this.execution.readEnvironmentWithout(GIT_LOCATION_VARIABLES),
          LC_ALL: "C",
        },
        input: files.join("\0"),
        replaceEnvironment: true,
      },
    );

    // 1 is git saying it ignores none of them.
    if (failure === undefined && status <= 1) {
      return {
        files: new Set(stdout.split("\0").filter((file) => file !== "")),
        problem: undefined,
      };
    }

    return stderr.includes(NO_REPOSITORY)
      ? { files: new Set(), problem: undefined }
      : {
          files: new Set(files),
          problem: stderr.trim() || String(failure?.message),
        };
  }

  // 🌎 Public Methods

  /** Whether Nx can cache a task writing these: it sees every one, so it restores none over a newer copy. */
  canRestore(
    outputs: readonly (TaskOutput | undefined)[],
    ignored: ReadonlySet<string>,
  ): boolean {
    return outputs.every(
      (output) => output !== undefined && !ignored.has(output.path),
    );
  }

  /** The files git or Nx ignores, all told from the workspace root. */
  listIgnored(files: readonly string[], workspaceRoot: string): IgnoredFiles {
    if (files.length === 0) return { files: new Set(), problem: undefined };

    const byGit = this.listIgnoredByGit(files, workspaceRoot);

    return {
      files: new Set(
        files.filter(
          (file) =>
            byGit.files.has(file) || this.isIgnoredByNx(file, workspaceRoot),
        ),
      ),
      problem: byGit.problem,
    };
  }

  /** A file as an output of its project, else of the workspace; undefined outside both, where Nx restores nothing. */
  toOutput({
    file,
    projectRoot,
    workspaceRoot,
  }: DescribeOutputArguments): TaskOutput | undefined {
    const from = (root: string): string =>
      path.relative(root, file).replaceAll("\\", "/");
    const inProject = from(path.join(workspaceRoot, projectRoot));
    const inWorkspace = from(workspaceRoot);

    // Another drive's path stays absolute.
    if (inWorkspace.startsWith("../") || path.isAbsolute(inWorkspace)) {
      return undefined;
    }

    return {
      output: inProject.startsWith("../")
        ? `{workspaceRoot}/${inWorkspace}`
        : `{projectRoot}/${inProject}`,
      path: inWorkspace,
    };
  }
}
