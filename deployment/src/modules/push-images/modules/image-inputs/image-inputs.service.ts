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

  /** An Nx file input of a project as a git glob, refused when no file matches it. */
  private globOf(input: string, project: string): string {
    const file = input
      .replace("{projectRoot}", project)
      .replace("{workspaceRoot}/", "");
    const glob = `:(glob)${file}`;
    const tracked = this.execution.execute(["git", "ls-files", "--", glob], {
      cwd: process.cwd(),
    });

    if (tracked.stdout.trim() === "") {
      throw new Error(`❌ ${project}: docker input ${input} matches no file`);
    }

    return glob;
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
    const globs: string[] = [];

    for (const input of inputs) {
      globs.push(this.globOf(input, project));
    }

    return (
      this.execution.execute(
        ["git", "diff", "--quiet", revision, "HEAD", "--", ...globs],
        { cwd: process.cwd() },
      ).status === 0
    );
  }
}
