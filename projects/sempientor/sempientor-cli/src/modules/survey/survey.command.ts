import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  parseSempientorAxis,
  parseSempientorProbeExpression,
  SempientorComposeCandidatesService,
  SempientorScoreCoinagesService,
  SempientorSurveyPhonotacticService,
  SempientorSurveySemanticService,
} from "@codebase/sempientor-core";

import { KIND_OPTIONS, toFlag, TOP_GAPS } from "./survey.constants";

import type { SurveyCommandOptions } from "./survey.types";

/**
 * Surveys a kind of gap and logs the counts: morphological composes candidate
 * forms from the induced affix senses, phonotactic enumerates the monosyllables
 * English permits, and each is linked to the attested words that occupy it;
 * semantic records the empty cells of a reduced space of meanings.
 */
@Command({
  arguments: "<kind> [seed...]",
  description:
    "Survey a kind of gap: `morphological`, `phonotactic` or `semantic`. Morphological applies every induced affix sense to every root that is a word, and records each form with its parts and senses as a reading, flagged for a broken spelling, an existing word and a base part of speech the sense does not select, never dropped; it also records candidates to the depth asked, occupied when an attested word is spelled as it, a gap otherwise; run `induce` first. Phonotactic enumerates the monosyllables the learned phonotactic statistics permit, records those a word is pronounced as, linked to it, and the highest scoring of those none is. Semantic takes the seeds of a domain (a probe expression) and 2 to 5 --axis `name=positive vs negative`, cuts each axis into --bins equal-width bins and records the --limit empty cells touched by the most occupied ones; it needs OPENROUTER_EMBEDDING_MODEL to match the model that embedded the senses. Reruns under the same limits add nothing already recorded. No hosted model is called.",
  name: "survey",
})
@Injectable()
export class SurveyCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorComposeCandidatesService)
    private readonly composeService: SempientorComposeCandidatesService,
    @Inject(SempientorScoreCoinagesService)
    private readonly scoreService: SempientorScoreCoinagesService,
    @Inject(SempientorSurveyPhonotacticService)
    private readonly phonotacticService: SempientorSurveyPhonotacticService,
    @Inject(SempientorSurveySemanticService)
    private readonly semanticService: SempientorSurveySemanticService,
  ) {
    super();
    this.logger.setContext(SurveyCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws, naming the kind, when an option the kind does not take is set. */
  private rejectStrayOptions(
    kind: keyof typeof KIND_OPTIONS,
    options: SurveyCommandOptions,
  ): void {
    const accepted: readonly string[] = KIND_OPTIONS[kind];
    const stray = Object.entries(options)
      .map(([name]) => name)
      .filter((name) => !accepted.includes(name))
      .map((name) => toFlag(name));

    if (stray.length > 0) {
      throw new Error(
        `The ${kind} survey does not take ${stray.join(", ")}; it takes ${accepted.map((name) => toFlag(name)).join(", ")}.`,
      );
    }
  }

  /** Surveys the empty cells of a reduced space and logs the counts with the ten best cells. */
  private async surveySemantic(
    seeds: readonly string[],
    options: SurveyCommandOptions,
  ): Promise<void> {
    this.rejectStrayOptions("semantic", options);

    const { axis = [], bins, limit, partOfSpeech, size } = options;
    const { axes, cells, ...summary } =
      await this.semanticService.surveySemantic({
        axes: axis.map((text) => parseSempientorAxis(text)),
        bins,
        limit,
        partOfSpeech,
        seeds: parseSempientorProbeExpression([...seeds]),
        size,
      });

    this.logger.log("🧭 Surveyed the semantic gaps", undefined, {
      ...summary,
      axes: axes.map(({ bins: count, name }) => ({ bins: count, name })),
      topCells: cells.slice(0, TOP_GAPS).map((cell) => ({
        form: cell.form,
        nearest: cell.cell.neighbors.map(({ lemma }) => lemma),
        occupiedNeighbors: cell.occupiedNeighbors,
        rank: cell.rank,
      })),
    });
  }

  // 🌎 Public Methods

  /** Collects `--axis`, which repeats: `name=positive vs negative`. */
  @Option({
    description:
      "A semantic axis as `name=positive vs negative`, each pole a probe expression; repeat 2 to 5 times",
    flags: "-a, --axis <axis>",
  })
  parseAxis(value: string, previous?: readonly string[]): string[] {
    return [...(previous ?? []), value];
  }

  /** Parses `--bins`, the bins each semantic axis is cut into. */
  @Option({
    description: "Equal-width bins per semantic axis, 2 to 10, 5 by default",
    flags: "--bins <count>",
  })
  parseBins(value: string): number {
    return Number.parseInt(value, 10);
  }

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

  /** Parses `--limit`, the most gaps a phonotactic or semantic survey records. */
  @Option({
    description:
      "Most gaps to record, best first: unattested sequences, 10000 by default, or empty cells, 200 by default and at most 10000",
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
    description:
      "Fewest members a sense, or real splits an affix, needs; 1 by default",
    flags: "-p, --minimum-productivity <count>",
  })
  parseMinimumProductivity(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--part-of-speech`, to keep a semantic domain to one. */
  @Option({
    description: "Keep a semantic domain to senses of this part of speech",
    flags: "--part-of-speech <partOfSpeech>",
  })
  parsePartOfSpeech(value: string): string {
    return value;
  }

  /** Parses `--size`, the most senses in a semantic domain. */
  @Option({
    description: "Senses in a semantic domain, 300 by default, at most 1000",
    flags: "--size <count>",
  })
  parseSize(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Surveys the kind asked for and logs the summary; rejects any other kind. */
  async run(
    passedParameters: string[],
    options: SurveyCommandOptions,
  ): Promise<void> {
    const [kind, ...seeds] = passedParameters;

    if (kind === "semantic") {
      await this.surveySemantic(seeds, options);

      return;
    }

    if (kind === "phonotactic") {
      this.rejectStrayOptions(kind, options);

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
        `Unknown survey kind "${kind ?? ""}"; use "morphological", "phonotactic" or "semantic".`,
      );
    }

    this.rejectStrayOptions(kind, options);

    const { senses, ...summary } =
      await this.composeService.composeCandidates(options);
    const readingsScored = await this.scoreService.rescore(summary.surveyId);

    this.logger.log("🗺️ Surveyed the morphological gaps", undefined, {
      ...summary,
      readingsScored,
      sensesTruncated: senses.filter(({ truncated }) => truncated).length,
    });
  }
}
