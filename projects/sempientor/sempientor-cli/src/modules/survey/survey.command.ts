import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorComposeCandidatesService } from "@codebase/sempientor-core";

import type { SurveyCommandOptions } from "./survey.types";

/**
 * Surveys morphological gaps: composes candidate forms from the induced affix
 * senses, links each to the attested words spelled as it, and logs the counts.
 */
@Command({
  arguments: "<kind>",
  description:
    "Survey a kind of gap; only `morphological` exists. Applies each induced affix sense to the attested roots it selects, to the depth asked, and records every form as a candidate: occupied when an attested word is spelled as it, a gap otherwise. Reruns under the same limits add nothing already recorded. Run `induce` first; no hosted model is called.",
  name: "survey",
})
@Injectable()
export class SurveyCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorComposeCandidatesService)
    private readonly composeService: SempientorComposeCandidatesService,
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

  /** Parses `--maximum-candidates-per-sense`, the most bases per sense. */
  @Option({
    description: "Most roots or bases one affix sense is applied to",
    flags: "-c, --maximum-candidates-per-sense <count>",
  })
  parseMaximumCandidatesPerSense(value: string): number {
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

  /** Parses `--minimum-productivity`, the fewest members a sense needs. */
  @Option({
    description: "Fewest attested members an affix sense needs, 1 by default",
    flags: "-p, --minimum-productivity <count>",
  })
  parseMinimumProductivity(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Composes the candidates and logs the summary; rejects any kind but morphological. */
  async run(
    passedParameters: string[],
    options: SurveyCommandOptions,
  ): Promise<void> {
    const [kind] = passedParameters;

    if (kind !== "morphological") {
      throw new Error(
        `Unknown survey kind "${kind ?? ""}"; use "morphological".`,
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
