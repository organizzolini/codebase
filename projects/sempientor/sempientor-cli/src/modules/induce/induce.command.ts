import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SEMPIENTOR_AFFIX_KINDS,
  SempientorDiffAffixSensesService,
  SempientorInduceDefinitionsService,
} from "@codebase/sempientor-core";

import { positiveNumberSchema } from "../../sempientor-cli.constants";

import type { InduceCommandOptions } from "./induce.types";

/**
 * Discovers each affix's senses from its attested words in three steps:
 * clusters, defines each cluster with the model, and diffs the result against
 * the dictionary's own affix entries. Failures and a spent quota are reported.
 */
@Command({
  description:
    "Induce affix senses, one prefix or suffix at a time, the one with most words first: cluster the embedded senses of the words split on it into its senses (merging near-duplicates, assigning every word that bears it to one, and noting the base parts of speech each sense selects), have the configured model define each sense, store each sense's centroid for syntax matching, then log how the induced senses diverge from the dictionary's own affix entries. Without --force only senses lacking a definition are sent to the model, so reruns spend nothing on defined senses; with --force every sense is redefined, spending one model call each. --limit stops after that many affixes, --maximum-senses caps the embedded senses clustered per affix at 2000 by default, a stable sample of the same ones on every run, and a run stopped by its limit or a spent daily quota leaves a checkpoint, so the next run resumes at the next affix. A morpheme is written only once its definitions are in; senses the model could not define are logged and make the command exit non-zero.",
  name: "induce",
})
@Injectable()
export class InduceCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorInduceDefinitionsService)
    private readonly induceService: SempientorInduceDefinitionsService,
    @Inject(SempientorDiffAffixSensesService)
    private readonly diffService: SempientorDiffAffixSensesService,
  ) {
    super();
    this.logger.setContext(InduceCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--embedding-model`, passed through unchanged. */
  @Option({
    description: "The model whose sense embeddings are clustered",
    flags: "-m, --embedding-model <model>",
  })
  parseEmbeddingModel(value: string): string {
    return value;
  }

  /** Parses `--force`, which turns redefinition on. */
  @Option({
    description:
      "Redefine senses that already have a definition, one model call each",
    flags: "--force",
  })
  parseForce(): boolean {
    return true;
  }

  /** Parses `--form`, the one affix spelling to induce, passed through unchanged. */
  @Option({
    description: "Only this affix, spelled without hyphens",
    flags: "-f, --form <form>",
  })
  parseForm(value: string): string {
    return value;
  }

  /** Parses `--kind`, which must be an affix kind. */
  @Option({
    description: `Only affixes of this kind: ${SEMPIENTOR_AFFIX_KINDS.join(", ")}`,
    flags: "-k, --kind <kind>",
  })
  parseKind(value: string): InduceCommandOptions["kind"] {
    const kind = SEMPIENTOR_AFFIX_KINDS.find((known) => known === value);

    if (kind === undefined) {
      throw new Error(
        `Unknown kind "${value}"; use one of ${SEMPIENTOR_AFFIX_KINDS.join(", ")}.`,
      );
    }

    return kind;
  }

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language of the affixes, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Parses `--limit`, the most affixes to induce. */
  @Option({
    description:
      "Most affixes to induce in this run; a later run resumes at the next",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Parses `--maximum-senses`, the most senses of one affix to cluster. */
  @Option({
    description:
      "Most embedded senses of one affix to cluster, 2000 by default; an affix with more is clustered from a stable sample, the same one on every run",
    flags: "--maximum-senses <count>",
  })
  parseMaximumSenses(value: string): number {
    return positiveNumberSchema.parse(value);
  }

  /** Induces, then diffs, logging each step; throws when a sense went undefined. */
  async run(
    _passedParameters: string[],
    options: InduceCommandOptions,
  ): Promise<void> {
    const {
      embeddingModel,
      force,
      form,
      kind,
      language,
      limit,
      maximumSenses,
    } = options;
    const induction = await this.induceService.induceDefinitions({
      embeddingModel,
      force,
      form,
      kind,
      language,
      limit,
      maximumSenses,
    });

    if (induction.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume",
        undefined,
        { ...induction },
      );
    } else {
      this.logger.log("✨ Defined the affix senses", undefined, {
        ...induction,
      });
    }

    const diff = await this.diffService.diffAffixSenses({
      form,
      kind,
      language,
    });

    this.logger.log(
      "🔍 Diffed the affix senses against the dictionary",
      undefined,
      { ...diff },
    );

    if (induction.failures.length > 0) {
      throw new Error(
        `${induction.failures.length} affix senses could not be defined; see the logged failures.`,
      );
    }
  }
}
