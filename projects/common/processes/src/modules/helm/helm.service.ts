import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import type { ExecutionResult } from "../execution/execution.types";

/** Runs the Helm commands several projects share. */
@Injectable()
export class HelmService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lints a chart strictly, streaming what Helm prints. */
  public lint(chartArguments: readonly string[]): ExecutionResult {
    return this.execution.execute(
      ["helm", "lint", "--strict", ...chartArguments],
      {
        output: "inherit",
      },
    );
  }

  /** Templates a release into `file`. */
  public template(
    release: string,
    chartArguments: readonly string[],
    file: string,
  ): ExecutionResult {
    return this.execution.execute(
      ["helm", "template", release, ...chartArguments],
      {
        output: { file },
      },
    );
  }
}
