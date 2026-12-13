import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorDiscoverAffixesService } from "@codebase/sempientor-core";

import { positiveNumberSchema } from "../../../../sempientor-cli.constants";

import type { DiscoverAffixesCommandOptions } from "./discover-affixes.types";

/**
 * Finds every prefix and suffix that several words of a language share and
 * logs how many it stored. It needs no model, and a rerun over an unchanged
 * lexicon changes nothing.
 */
@Command({
  description:
    "Discover every prefix and suffix that at least --minimum-words single-token lowercase words of a language share (each affix and its remaining stem at least the minimum length), store them with their word counts, link each word to the affixes it bears, and mark as attested the ones an etymology part or Wiktionary declares (after the migration that moved affix parts onto affixes, run morphemize before this command, so the parts exist); deterministic, with no model, and rerunning replaces the earlier result",
  name: "discover-affixes",
})
@Injectable()
export class DiscoverAffixesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorDiscoverAffixesService)
    private readonly discoverService: SempientorDiscoverAffixesService,
  ) {
    super();
    this.logger.setContext(DiscoverAffixesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language whose words are scanned, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Parses `--minimum-affix-length`, the fewest letters an affix may have. */
  @Option({
    description: "The fewest letters an affix may have, 2 by default",
    flags: "--minimum-affix-length <letters>",
  })
  parseMinimumAffixLength(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--minimum-stem-length`, the fewest letters the stem may have. */
  @Option({
    description:
      "The fewest letters the stem left without the affix may have, 2 by default",
    flags: "--minimum-stem-length <letters>",
  })
  parseMinimumStemLength(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--minimum-words`, the fewest words that must share an affix. */
  @Option({
    description: "The fewest words that must share an affix, 2 by default",
    flags: "--minimum-words <count>",
  })
  parseMinimumWords(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Discovers the affixes and logs how many, how many are attested, how many links were made and the ten with most words. */
  async run(
    _passedParameters: string[],
    options: DiscoverAffixesCommandOptions = {},
  ): Promise<void> {
    const summary = await this.discoverService.discoverAffixes(
      options,
      (chunk) => {
        this.logger.log("🔗 Linked a chunk of words", undefined, { ...chunk });
      },
    );

    this.logger.log("✨ Discovered the shared affixes", undefined, {
      ...summary,
    });
  }
}
