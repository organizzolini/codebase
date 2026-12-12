import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorPronunciationBackfillService } from "@codebase/sempientor-core";

import type { BackfillPronunciationsCommandOptions } from "./backfill-pronunciations.types";

/**
 * Reads a local pronunciation dictionary into the words that lack a lexicon
 * pronunciation and logs the run's summary. Rerunning after an interruption
 * resumes after the last committed batch; rerunning a finished file changes
 * nothing.
 */
@Command({
  description:
    "Read a local CMU Pronouncing Dictionary file into pronunciations for the words the lexicon gave none, as IPA, resuming after the last committed batch when an earlier run was interrupted",
  name: "backfill-pronunciations",
})
@Injectable()
export class BackfillPronunciationsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorPronunciationBackfillService)
    private readonly backfillService: SempientorPronunciationBackfillService,
  ) {
    super();
    this.logger.setContext(BackfillPronunciationsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--file`, the path of the dictionary to read, passed through unchanged. */
  @Option({
    description: "Path of the pronunciation dictionary (one word per line)",
    flags: "-f, --file <path>",
    required: true,
  })
  parseFile(value: string): string {
    return value;
  }

  /** Backfills from the dictionary and logs entries read, rows written, matches skipped and the resume point. */
  async run(
    _passedParameters: string[],
    options: BackfillPronunciationsCommandOptions,
  ): Promise<void> {
    const summary = await this.backfillService.backfillFile(options.file);

    this.logger.log(
      "✨ Backfilled pronunciations from the dictionary",
      undefined,
      {
        ...summary,
      },
    );
  }
}
