import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { LandReleaseService } from "./land-release.service";

/**
 * CLI command that lands the release commits waiting on the pending ref, as
 * the 🛬 Land Release step of Continuous Deployment.
 *
 * Reads `GITHUB_REPOSITORY` and `GITHUB_RUN_NUMBER`, and `GH_TOKEN` through
 * `gh`. Exits 0 when they landed or a newer release lands them, else 1.
 */
@Command({
  description:
    "Land the pending release commits on main once the merge queue is empty",
  name: "land-release",
})
@Injectable()
export class LandReleaseCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly landReleaseService: LandReleaseService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(LandReleaseCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lands the release commits and exits with the outcome. */
  public async run(): Promise<void> {
    try {
      process.exitCode = await this.landReleaseService.run();
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
