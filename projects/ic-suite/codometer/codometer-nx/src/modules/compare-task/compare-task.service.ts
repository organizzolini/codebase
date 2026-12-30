import path from "node:path";

import { ChangesService, ComparisonService, RunService } from "@codometer/core";
import { Injectable } from "@nestjs/common";

import type { CompareTaskArguments } from "./compare-task.types";

/** Reports what a branch changed for one run of the compare executor. */
@Injectable()
export class CompareTaskService {
  // 🏗 Dependency Injection

  constructor(
    private readonly changesService: ChangesService,
    private readonly comparisonService: ComparisonService,
    private readonly runService: RunService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Emits the change report, or prints why it cannot and fails the task. */
  public async runExecutor(
    args: CompareTaskArguments,
  ): Promise<{ success: boolean }> {
    const { context, options } = args;
    const flags = {
      ...options,
      base: (
        options.base ?? context.nxJsonConfiguration.defaultBase
      )?.toString(),
      head: options.head?.toString(),
      maximumCharacters: options.maximumCharacters?.toString(),
    };

    try {
      const comparison = this.comparisonService.readArguments({
        ...flags,
        config: path.resolve(context.root, options.config),
        directory: context.root,
      });
      const { report, types } = await this.changesService.report({
        ...comparison,
        project: options.projectDirectory,
      });

      await this.runService.emitChanges(flags, report, types);

      return { success: true };
    } catch (error: unknown) {
      process.stdout.write(
        `${error instanceof Error ? error.message : String(error)}\n`,
      );

      return { success: false };
    }
  }
}
