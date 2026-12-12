import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SempientorClusterAffixSensesService,
  SempientorDiffAffixSensesService,
  SempientorInduceDefinitionsService,
} from "@codebase/sempientor-core";
import { affixKinds } from "@codebase/sempientor-db";

import {
  positiveNumberSchema,
  wholeNumberSchema,
} from "../../sempientor-cli.constants";

import type { InduceCommandOptions } from "./induce.types";

/**
 * Discovers each affix's senses from its attested words in three steps:
 * clusters, defines each cluster with the model, and diffs the result against
 * the dictionary's own affix entries. Failures and a spent quota are reported.
 */
@Command({
  description:
    "Induce affix senses: store each sense's centroid for syntax matching, cluster the embedded senses of the words bearing each discovered affix into distinct senses (assigning every word that bears it to one), have the configured model define each cluster, and log how the induced senses diverge from the dictionary's own affix entries. Without --force only senses lacking a definition are sent to the model, so reruns spend nothing on defined senses; with --force every matching sense is redefined, spending one model call each and replacing its definition. Affixes are taken the one with most words first, then by id: --affixes sets how many form the run's window (100 by default) and --offset skips that many affixes before it, so the next day passes the offset plus the window; both the clustering and the definitions are confined to that window, so definitions follow the affix window and paging over every window defines every sense, --limit stops after that many definitions within it, --maximum-senses caps the embedded senses clustered per affix at 2000 by default, a stable sample of the same ones on every run, and rerunning the same window continues with the senses still undefined. A spent daily quota stops the run cleanly and the next run resumes; senses the model could not define are logged and make the command exit non-zero.",
  name: "induce",
})
@Injectable()
export class InduceCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorClusterAffixSensesService)
    private readonly clusterService: SempientorClusterAffixSensesService,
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

  /** Parses `--affixes`, the most affixes in the run's window. */
  @Option({
    description:
      "Most affixes in the window to cluster and define, the one with most words first, 100 by default",
    flags: "-a, --affixes <count>",
  })
  parseAffixes(value: string): number {
    return positiveNumberSchema.parse(value);
  }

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
    description: `Only affixes of this kind: ${affixKinds.join(", ")}`,
    flags: "-k, --kind <kind>",
  })
  parseKind(value: string): InduceCommandOptions["kind"] {
    const kind = affixKinds.find((known) => known === value);

    if (kind === undefined) {
      throw new Error(
        `Unknown kind "${value}"; use one of ${affixKinds.join(", ")}.`,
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

  /** Parses `--limit`, the most senses to define. */
  @Option({
    description: "Most senses to define in this run",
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

  /** Parses `--offset`, the affixes to skip before the window. */
  @Option({
    description:
      "Affixes to skip before the window, in order of most words first, counted after --form and --kind narrow them; the next window starts at the offset plus --affixes",
    flags: "-o, --offset <count>",
  })
  parseOffset(value: string): number {
    return wholeNumberSchema.parse(value);
  }

  /** Clusters, defines and diffs, logging each step; throws when a sense went undefined. */
  async run(
    _passedParameters: string[],
    options: InduceCommandOptions,
  ): Promise<void> {
    const {
      affixes,
      embeddingModel,
      force,
      form,
      kind,
      language,
      limit,
      maximumSenses,
      offset,
    } = options;
    const scope = { form, kind, language };
    const clustering = await this.clusterService.clusterAffixSenses({
      ...scope,
      embeddingModel,
      limit: affixes,
      maximumSenses,
      offset,
    });

    this.logger.log("🧩 Clustered the affix senses", undefined, {
      ...clustering,
    });

    const induction = await this.induceService.induceDefinitions({
      ...scope,
      affixes,
      force,
      limit,
      offset,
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

    const diff = await this.diffService.diffAffixSenses(scope);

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
