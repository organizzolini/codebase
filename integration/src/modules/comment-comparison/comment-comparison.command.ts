import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CommentComparisonService } from "./comment-comparison.service";

/**
 * CLI command that comments what a tool's comparison found on a pull request.
 *
 * Reads `PULL_REQUEST`, `GITHUB_REPOSITORY`, `RUNNER_TEMP`, and
 * `COMPARISON_BUILD_OUTCOME`. Without a pull request, it does nothing.
 */
@Command({
  arguments: "<tool>",
  description: "Comment what a tool's comparison found on a pull request",
  name: "comment-comparison",
})
@Injectable()
export class CommentComparisonCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly commentComparisonService: CommentComparisonService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CommentComparisonCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Comments the comparison, prints what happened, and sets the exit code. */
  public async run([tool = ""]: string[]): Promise<void> {
    // Nothing here is asynchronous; the base class signature is.
    await Promise.resolve();

    const outcome = this.commentComparisonService.comment(tool);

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
