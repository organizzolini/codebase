import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { screenshotsModeSchema } from "./pull-request-screenshots.constants";
import { PullRequestScreenshotsService } from "./pull-request-screenshots.service";

/**
 * CLI command that posts a pull request's screenshots in its description, or
 * checks that they are there and that each screenshots folder is tidy.
 *
 * Reads `PULL_REQUEST`. `check` is the default and never writes.
 */
@Command({
  arguments: "[mode]",
  description:
    "Post a pull request's screenshots at the top of its Testing section (write), or check them (check)",
  name: "pull-request-screenshots",
})
@Injectable()
export class PullRequestScreenshotsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly pullRequestScreenshotsService: PullRequestScreenshotsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PullRequestScreenshotsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs one mode, prints what happened, and sets the exit code. */
  async run(passedParameters: string[]): Promise<void> {
    // Nothing here is asynchronous; the base class signature is.
    await Promise.resolve();

    const outcome = this.pullRequestScreenshotsService.synchronize(
      screenshotsModeSchema.parse(passedParameters[0] ?? "check"),
    );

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
