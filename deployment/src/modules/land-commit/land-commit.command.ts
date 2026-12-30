import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { LandCommitService } from "./land-commit.service";

/**
 * CLI command that commits every changed file and lands the commit on `main`,
 * as the 🛬 Land Reports step of Continuous Reporting.
 *
 * Reads `GITHUB_REPOSITORY`, and `GH_TOKEN` through `gh`. Exits 1 when the
 * commit cannot land, else 0.
 */
@Command({
  description:
    "Commit every changed file and land it on main between merges and releases",
  name: "land-commit",
})
@Injectable()
export class LandCommitCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly landCommitService: LandCommitService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(LandCommitCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lands the commit and exits with the outcome. */
  public async run(): Promise<void> {
    try {
      process.exitCode = await this.landCommitService.run();
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
