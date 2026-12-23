import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

/** Says whether an image's declared inputs are still what it was built from. */
@Injectable()
export class ImageInputsService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the files hold a target: a file, or a folder ending in `/`. */
  private includes(files: readonly string[], target: string): boolean {
    return files.some((file) =>
      target.endsWith("/") ? file.startsWith(target) : file === target,
    );
  }

  /** The files a git command lists, or `undefined` when it fails. */
  private listedBy(args: readonly string[]): string[] | undefined {
    const { status, stdout } = this.execution.execute(["git", ...args], {
      cwd: process.cwd(),
    });

    return status === 0 ? stdout.split("\0").filter(Boolean) : undefined;
  }

  // 🌎 Public Methods

  /**
   * Whether no input changed from `revision` to `HEAD`. A revision this
   * repository lacks counts as a change.
   */
  public unchangedSince(
    revision: string,
    project: string,
    inputs: readonly string[],
  ): boolean {
    // The inputs are matched here, so no text from a file reaches git.
    const tracked = this.listedBy(["ls-files", "-z"]) ?? [];
    const changed = this.listedBy([
      "diff",
      "--name-only",
      "--no-renames",
      "-z",
      // Nothing after this is read as an option.
      "--end-of-options",
      revision,
      "HEAD",
    ]);
    let unchanged = changed !== undefined;

    for (const input of inputs) {
      const target = input
        .replace("{projectRoot}", project)
        .replace("{workspaceRoot}/", "")
        .replace("/**/*", "/");

      if (!this.includes(tracked, target)) {
        throw new Error(`❌ ${project}: docker input ${input} matches no file`);
      }

      if (this.includes(changed ?? [], target)) unchanged = false;
    }

    return unchanged;
  }
}
