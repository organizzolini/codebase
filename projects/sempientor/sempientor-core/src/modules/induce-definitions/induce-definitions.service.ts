import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { GraphRunsService, InferenceMissError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import {
  clusterAffixSensesInputSchema,
  morphemeCursorSchema,
} from "../cluster-affix-senses/cluster-affix-senses.constants";
import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";
import { MODEL } from "../model/model.constants";

import {
  definitionOutputSchema,
  definitionSchema,
  FAILURE_REASONS,
  induceDefinitionsInputSchema,
  MAX_GLOSSES_PER_WORD,
  MAX_TIMEOUTS_IN_A_ROW,
  SENSE_WORDS_SQL,
} from "./induce-definitions.constants";
import {
  definitionPrompt,
  inducedVersion,
  isTimeout,
  shortenGloss,
} from "./induce-definitions.utilities";

import type {
  MorphemePlan,
  PlannedCluster,
  SenseDefinition,
  WrittenPlan,
} from "../cluster-affix-senses/cluster-affix-senses.types";
import type { Model } from "../model/model.types";
import type {
  AffixEvidence,
  CheckedInduceDefinitionsInput,
  InduceDefinitionsInput,
  InduceDefinitionsSummary,
  Tally,
} from "./induce-definitions.types";
import type { BatchResult, BatchState } from "@codebase/inference";

/**
 * Clusters each morpheme's words into senses, merges near-duplicates, and
 * writes a definition for each from its attested words and glosses.
 *
 * A run stopped partway through a morpheme writes the definitions it has, and
 * the next run asks for the rest. A defined sense is left alone unless forced.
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

  /** Asks the model for the definition; the reason when none is usable. Repeated timeouts throw. */
  private async ask(
    prompt: string,
    tally: Tally,
  ): Promise<{ definition: string } | { reason: string }> {
    const { timeouts } = tally;

    tally.timeouts = 0;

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

      if (isTimeout(error)) {
        tally.timeouts = timeouts + 1;

        if (tally.timeouts < MAX_TIMEOUTS_IN_A_ROW) {
          return { reason: FAILURE_REASONS.timeout };
        }
      }

      throw error;
    }
  }

  /** Yields a definition for each planned cluster that lacks one, or for all when forced; a spent quota throws. */
  private async *defineClusters(
    plan: MorphemePlan,
    { exampleWords, force }: CheckedInduceDefinitionsInput,
    tally: Tally,
  ): AsyncGenerator<[signature: string, definition: SenseDefinition]> {
    const { form, id: morphemeId, kind } = plan.morpheme;

    for (const planned of plan.planned) {
      if (!force && planned.kept?.defined === true) {
        tally.skipped += 1;
        continue;
      }

      const evidence = await this.evidenceOf(plan, planned, exampleWords);

      tally.asked = true;

      const outcome = await this.ask(definitionPrompt(evidence), tally);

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

      yield [
        planned.signature,
        {
          definition: outcome.definition,
          model: this.model.generationModel,
          version: inducedVersion(this.model.generationVersion),
        },
      ];
    }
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
    const definitions = new Map<string, SenseDefinition>();
    const write = async (): Promise<WrittenPlan> => {
      const written = await this.cluster.writePlan(plan, {
        definitions,
        force: checked.force,
      });

      tally.induced += written.definitionsWritten;
      tally.skipped += definitions.size - written.definitionsWritten;

      return written;
    };

    try {
      for await (const [signature, definition] of this.defineClusters(
        plan,
        checked,
        tally,
      )) {
        definitions.set(signature, definition);
      }
    } catch (error) {
      // 💾 Keep the answers already paid for; the cursor stays, so a rerun asks for the rest.
      if (definitions.size > 0) {
        await write();
      }

      throw error;
    }

    const { clustering } = await write();

    tally.morphemes += clustering.skipped ? 0 : 1;

    return {
      cursor: JSON.stringify({
        id: morpheme.id,
        wordCount: morpheme.wordCount,
      }),
      processed: processed + 1,
    };
  }

  /** The model the run clusters by: the one asked for, else the only one that embedded a sense; null when none did. */
  private async resolveEmbeddingModel(
    requested: string | undefined,
  ): Promise<null | string> {
    if (requested !== undefined) {
      return requested;
    }

    const rows = await this.dataSource.query<{ model: string }[]>(
      `select distinct embedding_model as model from senses
        where embedding is not null limit 2`,
    );

    if (rows.length > 1) {
      throw new Error(
        "Senses are embedded by several models; pass --embedding-model to choose one.",
      );
    }

    return rows[0]?.model ?? null;
  }

  // 🌎 Public Methods

  /**
   * Defines morphemes, most words first, up to `limit` per call. A spent quota
   * leaves the run to resume; timed-out senses are skipped.
   */
  async induceDefinitions(
    input: InduceDefinitionsInput = {},
  ): Promise<InduceDefinitionsSummary> {
    const parsed = induceDefinitionsInputSchema.parse(input);
    const embeddingModel = await this.resolveEmbeddingModel(
      parsed.embeddingModel,
    );
    const tally: Tally = {
      asked: false,
      failures: [],
      induced: 0,
      morphemes: 0,
      skipped: 0,
      timeouts: 0,
    };

    if (embeddingModel === null) {
      return {
        failures: [],
        finished: true,
        induced: 0,
        model: null,
        morphemes: 0,
        quotaExhausted: false,
        resumed: false,
        skipped: 0,
        version: null,
      };
    }

    const checked = { ...parsed, embeddingModel };
    const graph = await this.graphRuns.batchLoop<BatchState>({
      nextBatch: async (state) => this.induceNextBatch(state, checked, tally),
    });
    const { form, kind, language } = checked;
    const outcome = await this.graphRuns.run(
      graph,
      {
        arguments: {
          embeddingModel,
          language,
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
