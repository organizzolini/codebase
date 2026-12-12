import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorEmbedSensesService } from "@codebase/sempientor-core";

import { wholeNumberSchema } from "../../sempientor-cli.constants";

import type { EmbedSensesCommandOptions } from "./embed-senses.types";

/**
 * Embeds the senses that lack a current embedding and logs the run's summary.
 * A spent daily quota ends the run with exit code zero; the next run resumes.
 */
@Command({
  description:
    "Embed each word sense into its vector column with the configured model, skipping senses already embedded by it, in batches of at most 500, those of words bearing the affixes with the most words first, then by sense id; --limit stops after that many senses and --offset skips that many of the senses still to embed (those already embedded are not counted), so each day rerun with the same --limit and no offset, or add the offset to skip a stretch; when the daily quota is spent it stops cleanly and the next run resumes",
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

  /** Parses `--limit`, the most senses to embed. */
  @Option({
    description: "Most senses to embed in this run",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return wholeNumberSchema.parse(value);
  }

  /** Parses `--offset`, the pending senses to skip. */
  @Option({
    description:
      "Pending senses to skip first, counted among those still to embed in the stated order",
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
