import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import {
  clusterAffixSensesInputSchema,
  morphemeCursorSchema,
} from "../cluster-affix-senses/cluster-affix-senses.constants";
import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";
import { GraphRunsService } from "../graph-runs/graph-runs.service";
import { MODEL } from "../model/model.constants";

import {
  definitionOutputSchema,
  definitionSchema,
  FAILURE_REASONS,
  induceDefinitionsInputSchema,
  MAX_GLOSSES_PER_WORD,
  SENSE_WORDS_SQL,
} from "./induce-definitions.constants";
import {
  definitionPrompt,
  inducedVersion,
  shortenGloss,
} from "./induce-definitions.utilities";

import type {
  MorphemePlan,
  PlannedCluster,
  SenseDefinition,
} from "../cluster-affix-senses/cluster-affix-senses.types";
import type { BatchResult, BatchState } from "../graph-runs/graph-runs.types";
import type { Model } from "../model/model.types";
import type {
  AffixEvidence,
  CheckedInduceDefinitionsInput,
  InduceDefinitionsInput,
  InduceDefinitionsSummary,
  Tally,
} from "./induce-definitions.types";

/**
 * Clusters each morpheme's words into senses, merges near-duplicates and
 * writes a definition for each from the attested words and their dictionary
 * glosses, as a graph run of one batch per morpheme. A morpheme is written
 * only once its definitions are in, so a spent quota leaves it for the next
 * run. A sense that has a definition is left alone unless forced.
 */
@Injectable()
export class InduceDefinitionsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly graphRuns: GraphRunsService,
    private readonly cluster: ClusterAffixSensesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the model for the definition; the reason when the answer is unusable. */
  private async ask(
    prompt: string,
  ): Promise<{ definition: string } | { reason: string }> {
    try {
      const { output } = await this.model.generateStructured(
        "analytical",
        definitionOutputSchema,
        prompt,
      );
      const checked = definitionSchema.safeParse(output.definition);

      return checked.success
        ? { definition: checked.data }
        : { reason: checked.error.issues[0]?.message ?? "Invalid definition" };
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return { reason: FAILURE_REASONS.badResponse };
      }

      throw error;
    }
  }

  /** Defines each planned cluster that lacks a definition, or all when forced; a spent quota throws. */
  private async defineClusters(
    plan: MorphemePlan,
    { exampleWords, force }: CheckedInduceDefinitionsInput,
    tally: Tally,
  ): Promise<Map<string, SenseDefinition>> {
    const definitions = new Map<string, SenseDefinition>();
    const { form, id: morphemeId, kind } = plan.morpheme;

    for (const planned of plan.planned) {
      if (!force && planned.kept?.defined === true) {
        tally.skipped += 1;
        continue;
      }

      const evidence = await this.evidenceOf(plan, planned, exampleWords);

      tally.asked = true;

      const outcome =
        evidence.words.length === 0
          ? { reason: FAILURE_REASONS.noWords }
          : await this.ask(definitionPrompt(evidence));

      if ("reason" in outcome) {
        tally.failures.push({
          form,
          kind,
          morphemeId,
          position: planned.position,
          reason: outcome.reason,
        });
        continue;
      }

      definitions.set(planned.signature, {
        definition: outcome.definition,
        model: this.model.generationModel,
        version: inducedVersion(this.model.generationVersion),
      });
    }

    return definitions;
  }

  /** The cluster's morpheme, and up to `exampleWords` of its words with the glosses of the senses they used. */
  private async evidenceOf(
    { morpheme, occurrences }: MorphemePlan,
    { cluster }: PlannedCluster,
    exampleWords: number,
  ): Promise<AffixEvidence> {
    const wordOf = new Map(
      occurrences.map(({ wordId, wordMorphemeId }) => [wordMorphemeId, wordId]),
    );
    const rows = await this.dataSource.query<
      {
        glosses: string[];
        id: string;
        lemma: string;
        partOfSpeech: string;
        totalWords: string;
      }[]
    >(SENSE_WORDS_SQL, [
      cluster.assignments.map(
        ({ wordMorphemeId }) => wordOf.get(wordMorphemeId) ?? null,
      ),
      exampleWords,
      cluster.assignments.map(({ wordSenseId }) => wordSenseId),
    ]);

    return {
      form: morpheme.form,
      kind: morpheme.kind,
      totalWords: Number(rows[0]?.totalWords ?? 0),
      words: rows.map(({ glosses, lemma, partOfSpeech }) => ({
        glosses: glosses
          .slice(0, MAX_GLOSSES_PER_WORD)
          .map((gloss) => shortenGloss(gloss)),
        lemma,
        partOfSpeech,
      })),
    };
  }

  /** Clusters, defines and writes the morpheme after the cursor, then moves the cursor to it; `"done"` when none is left. */
  private async induceNextBatch(
    { cursor, processed }: BatchState,
    checked: CheckedInduceDefinitionsInput,
    tally: Tally,
  ): Promise<"done" | BatchResult<BatchState>> {
    const after =
      cursor === null
        ? undefined
        : morphemeCursorSchema.parse(JSON.parse(cursor));
    const morpheme = await this.cluster.nextMorpheme(
      { form: checked.form, kind: checked.kind, language: checked.language },
      after,
    );

    if (morpheme === undefined) {
      return "done";
    }

    const plan = await this.cluster.planMorpheme(
      morpheme,
      clusterAffixSensesInputSchema.parse({
        embeddingModel: checked.embeddingModel,
        maximumSenses: checked.maximumSenses,
      }),
    );
    const batch: Tally = {
      asked: false,
      failures: [],
      induced: 0,
      morphemes: 0,
      skipped: 0,
    };
    const definitions = await this.defineClusters(plan, checked, batch);
    const written = await this.cluster.writePlan(plan, definitions);

    tally.asked ||= batch.asked;
    tally.failures.push(...batch.failures);
    tally.induced += definitions.size;
    tally.morphemes += written.skipped ? 0 : 1;
    tally.skipped += batch.skipped;

    return {
      cursor: JSON.stringify({
        id: morpheme.id,
        wordCount: morpheme.wordCount,
      }),
      processed: processed + 1,
    };
  }

  // 🌎 Public Methods

  /**
   * Clusters and defines the morphemes with most words first, one morpheme at
   * a time, up to `limit` of them in this invocation. A spent quota or budget
   * leaves the run unfinished, and the next call with the same scope resumes
   * from its cursor. Unusable answers are reported, never stored.
   */
  async induceDefinitions(
    input: InduceDefinitionsInput = {},
  ): Promise<InduceDefinitionsSummary> {
    const checked = induceDefinitionsInputSchema.parse(input);
    const tally: Tally = {
      asked: false,
      failures: [],
      induced: 0,
      morphemes: 0,
      skipped: 0,
    };
    const graph = await this.graphRuns.batchLoop<BatchState>({
      nextBatch: async (state) => this.induceNextBatch(state, checked, tally),
    });
    const { embeddingModel, form, kind, language } = checked;
    const outcome = await this.graphRuns.run(
      graph,
      {
        arguments: {
          language,
          ...(embeddingModel === undefined ? {} : { embeddingModel }),
          ...(form === undefined ? {} : { form }),
          ...(kind === undefined ? {} : { kind }),
        },
        command: "induce",
      },
      {
        budget: checked.limit ?? null,
        initial: { cursor: null, processed: 0 },
      },
    );

    return {
      failures: tally.failures,
      finished: outcome.finished,
      induced: tally.induced,
      model: tally.asked ? this.model.generationModel : null,
      morphemes: tally.morphemes,
      quotaExhausted: outcome.stoppedBy === "quota",
      resumed: outcome.resumed,
      skipped: tally.skipped,
      version: tally.asked
        ? inducedVersion(this.model.generationVersion)
        : null,
    };
  }
}
