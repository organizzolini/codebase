import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorEmbedSensesService } from "@codebase/sempientor-core";

import { positiveNumberSchema } from "../../sempientor-cli.constants";

import type { EmbedCommandOptions } from "./embed.types";

/**
 * Embeds the senses that lack a current embedding and logs the run's summary.
 * A spent daily quota ends the run with exit code zero; the next run resumes.
 */
@Command({
  description:
    "Embed each word sense into its vector column with the configured model, skipping senses already embedded by it, in batches of at most 500, senses of words split on the widest morpheme first, then by sense id; --limit caps how many senses this run embeds, and a run that stops at its limit, or when the daily quota is spent, leaves a checkpoint so the next run resumes after the last sense it embedded",
  name: "embed",
})
@Injectable()
export class EmbedCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorEmbedSensesService)
    private readonly embedSensesService: SempientorEmbedSensesService,
  ) {
    super();
    this.logger.setContext(EmbedCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--limit`, the most senses this run embeds. */
  @Option({
    description:
      "Most senses this run embeds; a later run resumes where this one stopped",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Embeds the pending senses up to `--limit` and logs the summary; a quota stop logs a warning instead. */
  async run(
    _passedParameters: string[],
    options: EmbedCommandOptions,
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
