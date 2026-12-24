import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { ReportCodometerChangesService } from "./report-codometer-changes.service";

/**
 * CLI command that writes what a pull request changed, compared with its base,
 * into its body.
 *
 * Reads `PULL_REQUEST`, `PULL_REQUEST_BASE`, `GITHUB_REPOSITORY`, and
 * `RUNNER_TEMP`. Exits 1 when either of the first two is unset, or with the
 * failed step's code. Failing to fetch the baseline is only a warning.
 */
@Command({
  description:
    "Write what a pull request changed, compared with its base, into its body",
  name: "report-codometer-changes",
})
@Injectable()
export class ReportCodometerChangesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly reportCodometerChangesService: ReportCodometerChangesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ReportCodometerChangesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reports the changes, prints what happened, and sets the exit code. */
  public async run(): Promise<void> {
    // Nothing here is asynchronous; the base class signature is.
    await Promise.resolve();

    const outcome = this.reportCodometerChangesService.report();

    for (const line of outcome.lines) {
      if (outcome.exitCode === 0) {
        console.info(line);
      } else {
        console.error(line);
      }
    }

    process.exitCode = outcome.exitCode;
  }
}
