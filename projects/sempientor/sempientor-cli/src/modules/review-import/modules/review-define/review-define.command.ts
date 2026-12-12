import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorDefineCoinagesService } from "@codebase/sempientor-core";

import type { ReviewDefineCommandOptions } from "./review-define.types";

/**
 * Has the model define each approved candidate that lacks a definition,
 * recording each as a coinage, and logs the counts. A spent daily quota ends
 * the run with exit code zero and a rerun resumes; any other error exits non-zero.
 */
@Command({
  arguments: "[surveyId]",
  description:
    "Write a definition for each candidate approved without one, from how it is composed, several to a request, and record each as a coinage with that definition. A definition a person wrote is never replaced. Candidates the model failed on are logged with their reasons and tried again on the next run. When the daily quota is spent it stops cleanly and a rerun resumes at the candidates still awaiting a definition",
  name: "review-define",
})
@Injectable()
export class ReviewDefineCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorDefineCoinagesService)
    private readonly defineService: SempientorDefineCoinagesService,
  ) {
    super();
    this.logger.setContext(ReviewDefineCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--batch-size`, the approved candidates one request carries. */
  @Option({
    description: "Approved candidates one request carries, 5 by default",
    flags: "-b, --batch-size <count>",
  })
  parseBatchSize(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--limit`, the most approved candidates the run takes. */
  @Option({
    description: "Most approved candidates this run takes, 100 by default",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Writes the definitions and logs what it recorded, what failed, and whether the quota ended the run. */
  async run(
    passedParameters: string[],
    options: ReviewDefineCommandOptions,
  ): Promise<void> {
    const [surveyId] = passedParameters;
    const { failed, ...summary } = await this.defineService.defineCoinages({
      ...options,
      surveyId,
    });

    if (failed.length > 0) {
      this.logger.warn(
        "⚠️ Left these candidates without a definition",
        undefined,
        {
          failed,
        },
      );
    }

    if (summary.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume the candidates awaiting a definition",
        undefined,
        { ...summary, failed: failed.length },
      );

      return;
    }

    this.logger.log("📖 Defined the approved candidates", undefined, {
      ...summary,
      failed: failed.length,
    });
  }
}
