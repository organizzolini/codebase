import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorAssaySurveyService } from "@codebase/sempientor-core";

import {
  positiveNumberSchema,
  wholeNumberSchema,
} from "../../../../sempientor-cli.constants";

import type { AssayCommandOptions } from "./assay.types";

/**
 * Assays a survey's candidates in cost order and logs how many each assay
 * removed. A spent daily quota ends the run with exit code zero; a rerun
 * resumes at the candidates still pending, and any other error exits non-zero.
 */
@Command({
  arguments: "<surveyId>",
  description:
    "Assay a survey's candidates, cheapest first: form blocking, attestation against the lexicon and the loaded frequency corpus, then meaning blocking, which embeds the survivors in batches of at most 500, finds the nearest senses and has the configured model judge them several candidates to a request. Every verdict is recorded and no candidate is deleted. Candidates that passed form blocking and attestation are numbered in a fixed order, those with the widest affix (most words) first, then by form, whether judged or not: --offset skips that many places and --limit takes that many places after them, and only the candidates in that window still without a verdict are judged, so a window can judge fewer than --limit; day one is --limit N, day two --offset N --limit N, and so on. When the daily quota is spent it stops cleanly and a rerun resumes at the candidates still pending",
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

  /** Parses `--judge-batch-size`, the candidates one judging request carries. */
  @Option({
    description: "Candidates one judging request carries, 10 by default",
    flags: "-b, --judge-batch-size <count>",
  })
  parseJudgeBatchSize(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--limit`, the places in the window. */
  @Option({
    description:
      "Places in the window of candidates meaning blocking takes, judged or not; fewer may be judged",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--minimum-occurrences`, the corpus floor that attests a form. */
  @Option({
    description: "Fewest corpus occurrences that attest a form, 1 by default",
    flags: "-m, --minimum-occurrences <count>",
  })
  parseMinimumOccurrences(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--neighbors`, the similar senses the judge sees per candidate. */
  @Option({
    description: "Similar senses the judge sees per candidate, 5 by default",
    flags: "-s, --neighbors <count>",
  })
  parseNeighbors(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--offset`, the places to skip. */
  @Option({
    description:
      "Places to skip first, counted over every candidate in the stated order, judged or not",
    flags: "-o, --offset <count>",
  })
  parseOffset(value: string): number {
    return wholeNumberSchema.parse(value);
  }

  /** Assays the survey and logs what each assay removed, and whether the quota ended the run. */
  async run(
    passedParameters: string[],
    options: AssayCommandOptions,
  ): Promise<void> {
    const [surveyId] = passedParameters;
    const { meaning, ...summary } = await this.assayService.assaySurvey({
      ...options,
      surveyId: surveyId ?? "",
    });
    const { blocked, ...counts } = meaning;

    if (blocked.length > 0) {
      this.logger.log("🚫 Meaning blocked these candidates", undefined, {
        blocked,
      });
    }

    if (summary.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume the pending candidates",
        undefined,
        { ...summary, meaning: counts },
      );

      return;
    }

    this.logger.log("🧪 Assayed the survey", undefined, {
      ...summary,
      meaning: counts,
    });
  }
}
