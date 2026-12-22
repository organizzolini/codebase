import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorAssaySurveyService } from "@codebase/sempientor-core";

import { positiveNumberSchema } from "../../../../sempientor-cli.constants";

import type { AssayCommandOptions } from "./assay.types";

/**
 * Fills a survey's meaning columns a wave at a time and logs what each
 * did. A spent daily quota or budget ends the run with exit code zero; a rerun
 * resumes in the phase and at the reading where it stopped, and any other
 * error exits non-zero.
 */
@Command({
  arguments: "<surveyId>",
  description:
    "Assay a survey's coinages a wave at a time in one resumable run. A wave is the next unjudged coinages, every affix sense's best first, and goes through three phases before the next: embed each coinage's composed gloss, 500 to a request; place it against the nearest existing word, from the database alone, marking a reading spelled as a word whose meaning is far from every sense of that word; then have the configured model judge it, rating how clearly it reads as its meaning, and rescore it. A wave holds 500 coinages, or a third of what is left of --limit. --limit is one budget spent across the phases, and a stop on the budget or on the daily quota leaves the run to resume on the next invocation",
  name: "assay",
})
@Injectable()
export class AssayCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorAssaySurveyService)
    private readonly assayService: SempientorAssaySurveyService,
  ) {
    super();
    this.logger.setContext(AssayCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--judge-batch-size`, the readings one judging request carries. */
  @Option({
    description: "Readings one judging request carries, 10 by default",
    flags: "-b, --judge-batch-size <count>",
  })
  parseJudgeBatchSize(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--limit`, the readings this invocation may process across the phases. */
  @Option({
    description:
      "Coinages this invocation may process, one budget shared by every phase; each coinage counts once per phase",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Assays the survey and logs what it did, and whether the quota ended the run. */
  async run(
    passedParameters: string[],
    options: AssayCommandOptions,
  ): Promise<void> {
    const [surveyId] = passedParameters;
    const summary = await this.assayService.assaySurvey({
      ...options,
      surveyId: surveyId ?? "",
    });

    if (summary.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume the pending readings",
        undefined,
        { ...summary },
      );

      return;
    }

    this.logger.log(
      summary.finished
        ? "🧪 Assayed the survey"
        : "🧪 Assayed part of the survey; run again to resume",
      undefined,
      { ...summary },
    );
  }
}
