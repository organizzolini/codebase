import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorEmbedSensesService } from "@codebase/sempientor-core";

import {
  positiveNumberSchema,
  wholeNumberSchema,
} from "../../sempientor-cli.constants";

import type { EmbedSensesCommandOptions } from "./embed-senses.types";

/**
 * Embeds the senses that lack a current embedding and logs the run's summary.
 * A spent daily quota ends the run with exit code zero; the next run resumes.
 */
@Command({
  description:
    "Embed each word sense into its vector column with the configured model, skipping senses already embedded by it, in batches of at most 500, those of words bearing the affixes with the most words first, then by sense id; the senses are numbered in that order whether embedded or not, --offset skips that many places and --limit takes that many places after them, and only the senses in that window still lacking an embedding are embedded, so a window can embed fewer than --limit; day one is --limit N, day two --offset N --limit N, and so on; when the daily quota is spent it stops cleanly and the next run resumes",
  name: "embed-senses",
})
@Injectable()
export class EmbedSensesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorEmbedSensesService)
    private readonly embedSensesService: SempientorEmbedSensesService,
  ) {
    super();
    this.logger.setContext(EmbedSensesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--limit`, the places in the window. */
  @Option({
    description:
      "Places in the window, counted over every sense whether embedded or not; fewer may be embedded",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--offset`, the places to skip. */
  @Option({
    description:
      "Places to skip first, counted over every sense in the stated order, embedded or not",
    flags: "-o, --offset <count>",
  })
  parseOffset(value: string): number {
    return wholeNumberSchema.parse(value);
  }

  /** Embeds a slice of the pending senses and logs how many, how many were skipped and whether the quota ended the run. */
  async run(
    _passedParameters: string[],
    options: EmbedSensesCommandOptions,
  ): Promise<void> {
    const summary = await this.embedSensesService.embedSenses(options);

    if (summary.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume",
        undefined,
        { ...summary },
      );

      return;
    }

    this.logger.log("✨ Embedded the word senses", undefined, { ...summary });
  }
}
