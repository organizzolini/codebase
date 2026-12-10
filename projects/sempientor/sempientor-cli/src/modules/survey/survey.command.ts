import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SempientorComposeCandidatesService,
  SempientorSurveyPhonotacticService,
} from "@codebase/sempientor-core";

import { TOP_GAPS } from "./survey.constants";

import type { SurveyCommandOptions } from "./survey.types";

/**
 * Surveys a kind of gap and logs the counts: morphological composes candidate
 * forms from the induced affix senses, phonotactic enumerates the monosyllables
 * English permits, and each is linked to the attested words that occupy it.
 */
@Command({
  arguments: "<kind>",
  description:
    "Survey a kind of gap: `morphological` or `phonotactic`. Morphological applies each induced affix sense to the attested roots it selects, to the depth asked, and records every form as a candidate: occupied when an attested word is spelled as it, a gap otherwise; run `induce` first. Phonotactic enumerates the monosyllables the learned phonotactic statistics permit, records those a word is pronounced as, linked to it, and the highest scoring of those none is. Reruns under the same limits add nothing already recorded. No hosted model is called.",
  name: "survey",
})
@Injectable()
export class SurveyCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorComposeCandidatesService)
    private readonly composeService: SempientorComposeCandidatesService,
    @Inject(SempientorSurveyPhonotacticService)
    private readonly phonotacticService: SempientorSurveyPhonotacticService,
  ) {
    super();
    this.logger.setContext(SurveyCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--form`, the one affix spelling to survey, passed through unchanged. */
  @Option({
    description: "Only this affix, spelled without hyphens",
    flags: "-f, --form <form>",
  })
  parseForm(value: string): string {
    return value;
  }

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language of the affixes and words, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Parses `--limit`, the most gaps a phonotactic survey records. */
  @Option({
    description:
      "Most unattested sequences to record, best first, 10000 by default",
    flags: "--limit <count>",
  })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--maximum-candidates-per-sense`, the most bases per sense. */
  @Option({
    description: "Most roots or bases one affix sense is applied to",
    flags: "-c, --maximum-candidates-per-sense <count>",
  })
  parseMaximumCandidatesPerSense(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--maximum-coda`, the most consonants closing a syllable. */
  @Option({
    description: "Most consonants a syllable's coda may hold, 3 by default",
    flags: "--maximum-coda <count>",
  })
  parseMaximumCoda(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--maximum-depth`, the most affixes a candidate carries. */
  @Option({
    description: "Most affixes a candidate may carry, 1 by default",
    flags: "-d, --maximum-depth <count>",
  })
  parseMaximumDepth(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--maximum-nucleus`, the most vowel segments in a syllable. */
  @Option({
    description: "Most segments a syllable's nucleus may hold, 2 by default",
    flags: "--maximum-nucleus <count>",
  })
  parseMaximumNucleus(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--maximum-onset`, the most consonants opening a syllable. */
  @Option({
    description: "Most consonants a syllable's onset may hold, 3 by default",
    flags: "--maximum-onset <count>",
  })
  parseMaximumOnset(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--minimum-count`, the fewest occurrences that make a position or pair legal. */
  @Option({
    description:
      "Fewest word transcriptions that make a segment or pair count as legal, 5 by default",
    flags: "--minimum-count <count>",
  })
  parseMinimumCount(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--minimum-productivity`, the fewest members a sense needs. */
  @Option({
    description: "Fewest attested members an affix sense needs, 1 by default",
    flags: "-p, --minimum-productivity <count>",
  })
  parseMinimumProductivity(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Surveys the kind asked for and logs the summary; rejects any other kind. */
  async run(
    passedParameters: string[],
    options: SurveyCommandOptions,
  ): Promise<void> {
    const [kind] = passedParameters;

    if (kind === "phonotactic") {
      const { gaps, ...summary } =
        await this.phonotacticService.surveyPhonotactic(options);

      this.logger.log("🔤 Surveyed the phonotactic gaps", undefined, {
        ...summary,
        topGaps: gaps.slice(0, TOP_GAPS),
      });

      return;
    }

    if (kind !== "morphological") {
      throw new Error(
        `Unknown survey kind "${kind ?? ""}"; use "morphological" or "phonotactic".`,
      );
    }

    const { senses, ...summary } =
      await this.composeService.composeCandidates(options);

    this.logger.log("🗺️ Surveyed the morphological gaps", undefined, {
      ...summary,
      sensesTruncated: senses.filter(({ truncated }) => truncated).length,
    });
  }
}
