import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

/** Runs the Git commands several projects share. */
@Injectable()
export class GitService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Reads one Git setting.
   * @returns Its value, or `undefined` when it is unset.
   */
  public getConfig(
    name: string,
    options: { global?: boolean } = {},
  ): string | undefined {
    const result = this.execution.execute([
      "git",
      "config",
      ...(options.global === true ? ["--global"] : ["--get"]),
      name,
    ]);

    return result.status === 0 ? result.stdout.trim() : undefined;
  }

  /** Sets a global Git setting, streaming what Git prints, and throws when it fails. */
  public setGlobalConfig(name: string, value: string): void {
    this.execution.executeOrThrow(["git", "config", "--global", name, value], {
      output: "inherit",
    });
  }
}
