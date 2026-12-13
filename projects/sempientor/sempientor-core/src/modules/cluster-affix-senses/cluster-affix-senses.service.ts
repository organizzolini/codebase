import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";

import {
  CENTROIDS_SQL,
  clusterAffixSensesInputSchema,
  EMBEDDINGS_SQL,
  LEGACY_AFFIX_SQL,
  LEGACY_WORD_AFFIXES_SQL,
  MORPHEMES_SQL,
  OCCURRENCES_SQL,
  SENSES_SQL,
  STORED_SENSES_SQL,
  vectorSchema,
} from "./cluster-affix-senses.constants";
import { induceClusters, planClusters } from "./cluster-affix-senses.utilities";

import type {
  AffixClustering,
  Assignment,
  CheckedClusterAffixSensesInput as Checked,
  ClusterAffixSensesInput,
  ClusterAffixSensesSummary,
  DefinedCluster,
  EmbeddedSense,
  MorphemeOccurrence,
  MorphemePlan,
  MorphemeReference as MorphemeReference,
  SenseDefinition,
  StoredSense,
} from "./cluster-affix-senses.types";
import type { EntityManager } from "typeorm";

/**
 * Clusters the embedded senses of the words split on a morpheme, in the first
 * 1024 dimensions, into the morpheme's distinct senses, merges near-duplicates,
 * assigns each split to one and records the word sense that placed it, then
 * stores each sense's centroid and the base parts of speech it selects. It
 * keeps the legacy affix rows in step. It never calls the model.
 */
@Injectable()
export class ClusterAffixSensesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The summary of a morpheme that was left alone. */
  private emptyStats(
    morpheme: MorphemeReference,
    embedding: { model: null | string; reason: AffixClustering["skipReason"] },
  ): AffixClustering {
    return {
      assignedWords: 0,
      clusters: 0,
      droppedForAssignment: 0,
      droppedForWords: 0,
      embeddingModel: embedding.model,
      form: morpheme.form,
      kind: morpheme.kind,
      morphemeId: morpheme.id,
      outlierSenses: 0,
      sensesClustered: 0,
      skipped: true,
      skipReason: embedding.reason ?? "no-embedded-senses",
      unassignedWords: 0,
      unchangedClusters: 0,
    };
  }

  /** Moves kept senses to their new positions without two sharing one. */
  private async movePositions(
    manager: EntityManager,
    moving: readonly { id: string; position: number }[],
  ): Promise<void> {
    if (moving.length === 0) {
      return;
    }

    const ids = moving.map(({ id }) => id);

    await manager.query(
      `update morpheme_senses set position = -1 - position, updated_at = now()
        where id = any($1::uuid[])`,
      [ids],
    );
    await manager.query(
      `update morpheme_senses set position = v.position, updated_at = now()
         from unnest($1::uuid[], $2::int[]) as v(id, position)
        where morpheme_senses.id = v.id`,
      [ids, moving.map(({ position }) => position)],
    );
  }

  /** The embedded senses of the words split on the morpheme: a stable sample of at most `maximumSenses`. */
  private async readSenses(
    morphemeId: string,
    { maximumSenses, model }: { maximumSenses: number; model: string },
  ): Promise<EmbeddedSense[]> {
    const rows = await this.dataSource.query<
      { position: number; senseId: string; vector: string; wordId: string }[]
    >(SENSES_SQL, [morphemeId, model, EMBEDDING_COLUMN_WIDTH, maximumSenses]);

    return rows.map(({ position, senseId, vector, wordId }) => ({
      position,
      senseId,
      vector: vectorSchema.parse(JSON.parse(vector)),
      wordId,
    }));
  }

  /** Records the chosen word sense of each kept occurrence that differs. */
  private async refreshWordSenses(
    manager: EntityManager,
    assignments: readonly Assignment[],
  ): Promise<void> {
    if (assignments.length === 0) {
      return;
    }

    await manager.query(
      `update morpheme_sense_members t set word_sense_id = v.word_sense_id, updated_at = now()
         from unnest($1::uuid[], $2::uuid[]) as v(word_morpheme_id, word_sense_id)
        where t.word_morpheme_id = v.word_morpheme_id
          and t.word_sense_id is distinct from v.word_sense_id`,
      [
        assignments.map(({ wordMorphemeId }) => wordMorphemeId),
        assignments.map(({ wordSenseId }) => wordSenseId),
      ],
    );
  }

  /** Stores the planned clusters in order, keeping rows of identical ones; returns how many it kept. */
  private async rewrite(
    manager: EntityManager,
    plan: MorphemePlan,
    definitions: ReadonlyMap<string, SenseDefinition>,
  ): Promise<number> {
    const { id: morphemeId } = plan.morpheme;
    const [legacy] = await manager.query<{ id: string }[]>(LEGACY_AFFIX_SQL, [
      morphemeId,
    ]);
    const affixId = legacy?.id ?? "";
    const planned = planClusters(
      plan.planned.map(({ cluster }) => cluster),
      await this.storedSenses(manager, morphemeId),
      plan.occurrences,
    ).map((entry) => ({
      ...entry,
      definition: definitions.get(entry.signature),
    }));
    const kept = planned.flatMap(({ kept: sense, position }) =>
      sense === undefined
        ? []
        : [{ id: sense.id, moved: sense.position !== position, position }],
    );
    const assigned = new Set(
      planned.flatMap(({ cluster }) => cluster.wordMorphemeIds),
    );
    const wordAffixIds = await this.writeWordAffixes(
      manager,
      affixId,
      plan.occurrences.filter(({ wordMorphemeId }) =>
        assigned.has(wordMorphemeId),
      ),
    );

    await manager.query(
      `delete from morpheme_senses where affix_id = $1 and id <> all($2::uuid[])`,
      [affixId, kept.map(({ id }) => id)],
    );
    await this.movePositions(
      manager,
      kept.filter(({ moved }) => moved),
    );
    await this.refreshWordSenses(
      manager,
      planned.flatMap(({ cluster, kept: sense }) =>
        sense === undefined ? [] : cluster.assignments,
      ),
    );
    await this.updateKept(manager, planned);
    await this.writeNew(
      manager,
      { affixId, morphemeId, wordAffixIds },
      planned.filter(({ kept: sense }) => sense === undefined),
    );

    return kept.length;
  }

  /** The one model embedding the senses of the morpheme's words; none, or a mixed state, is a reason to skip. */
  private async soleEmbedding(morphemeId: string): Promise<{
    model: null | string;
    reason: "mixed-embeddings" | "no-embedded-senses" | null;
  }> {
    const rows = await this.dataSource.query<{ model: string }[]>(
      EMBEDDINGS_SQL,
      [morphemeId],
    );
    const [only] = rows;

    if (rows.length > 1) {
      return { model: null, reason: "mixed-embeddings" };
    }

    return { model: only?.model ?? null, reason: null };
  }

  /** The senses a morpheme has, each with its word morphemes in ascending order. */
  private async storedSenses(
    manager: Pick<EntityManager, "query">,
    morphemeId: string,
  ): Promise<StoredSense[]> {
    const rows = await manager.query<
      {
        defined: boolean;
        id: string;
        position: number;
        wordMorphemeIds: string[];
      }[]
    >(STORED_SENSES_SQL, [morphemeId]);

    return rows.map(({ defined, id, position, wordMorphemeIds }) => ({
      defined,
      id,
      position,
      wordMorphemeIds: wordMorphemeIds.toSorted(),
    }));
  }

  /** Sets the morpheme and parts of speech of each kept sense, and the definition of those given one. */
  private async updateKept(
    manager: EntityManager,
    planned: readonly DefinedCluster[],
  ): Promise<void> {
    const kept = planned.flatMap(({ definition, kept: sense, partsOfSpeech }) =>
      sense === undefined ? [] : [{ definition, id: sense.id, partsOfSpeech }],
    );

    if (kept.length === 0) {
      return;
    }

    await manager.query(
      `update morpheme_senses s
          set selected_parts_of_speech = string_to_array(v.parts, ','),
              definition = coalesce(v.definition, s.definition),
              induced_model = case when v.definition is null then s.induced_model else v.model end,
              induced_version = case when v.definition is null then s.induced_version else v.version end,
              updated_at = now()
         from unnest($1::uuid[], $2::text[], $3::text[], $4::text[], $5::text[])
              as v(id, parts, definition, model, version)
        where s.id = v.id`,
      [
        kept.map(({ id }) => id),
        kept.map(({ partsOfSpeech }) => partsOfSpeech.join(",")),
        kept.map(({ definition }) => definition?.definition ?? null),
        kept.map(({ definition }) => definition?.model ?? null),
        kept.map(({ definition }) => definition?.version ?? null),
      ],
    );
  }

  /** Inserts the new senses at their positions, with their occurrences. */
  private async writeNew(
    manager: EntityManager,
    ids: {
      affixId: string;
      morphemeId: string;
      wordAffixIds: ReadonlyMap<string, string>;
    },
    fresh: readonly DefinedCluster[],
  ): Promise<void> {
    if (fresh.length === 0) {
      return;
    }

    const { affixId, morphemeId, wordAffixIds } = ids;
    const defined = fresh.map(({ definition }) => definition);

    await manager.query(
      `insert into morpheme_senses
         (affix_id, morpheme_id, position, selected_parts_of_speech,
          definition, induced_model, induced_version)
       select $1, $2, v.position, string_to_array(v.parts, ','),
              v.definition, v.model, v.version
         from unnest($3::int[], $4::text[], $5::text[], $6::text[], $7::text[])
              as v(position, parts, definition, model, version)`,
      [
        affixId,
        morphemeId,
        fresh.map(({ position }) => position),
        fresh.map(({ partsOfSpeech }) => partsOfSpeech.join(",")),
        defined.map((entry) => entry?.definition ?? null),
        defined.map((entry) => entry?.model ?? null),
        defined.map((entry) => entry?.version ?? null),
      ],
    );

    const members = fresh.flatMap(({ cluster, position }) =>
      cluster.assignments.map((assignment) => ({ ...assignment, position })),
    );

    await manager.query(
      `insert into morpheme_sense_members
         (affix_id, word_affix_id, word_morpheme_id, sense_id, word_sense_id)
       select $1, v.word_affix_id, v.word_morpheme_id, s.id, v.word_sense_id
         from unnest($2::uuid[], $3::uuid[], $4::int[], $5::uuid[])
              as v(word_affix_id, word_morpheme_id, position, word_sense_id)
         join morpheme_senses s on s.affix_id = $1 and s.position = v.position`,
      [
        affixId,
        members.map(
          ({ wordMorphemeId }) => wordAffixIds.get(wordMorphemeId) ?? null,
        ),
        members.map(({ wordMorphemeId }) => wordMorphemeId),
        members.map(({ position }) => position),
        members.map(({ wordSenseId }) => wordSenseId),
      ],
    );
  }

  /** Gives each occurrence its legacy word affixes row; the row ids by word morpheme id. */
  private async writeWordAffixes(
    manager: EntityManager,
    affixId: string,
    occurrences: readonly MorphemeOccurrence[],
  ): Promise<Map<string, string>> {
    if (occurrences.length === 0) {
      return new Map();
    }

    const rows = await manager.query<{ id: string; wordId: string }[]>(
      LEGACY_WORD_AFFIXES_SQL,
      [
        affixId,
        occurrences.map(({ wordId }) => wordId),
        occurrences.map(({ stem }) => stem),
        occurrences.map(({ stemWordId }) => stemWordId),
      ],
    );
    const byWord = new Map(rows.map(({ id, wordId }) => [wordId, id]));

    return new Map(
      occurrences.flatMap(({ wordId, wordMorphemeId }) => {
        const id = byWord.get(wordId);

        return id === undefined ? [] : [[wordMorphemeId, id] as const];
      }),
    );
  }

  // 🌎 Public Methods

  /** Clusters the named morpheme, or the `limit` with most words after skipping `offset`, a transaction each. */
  async clusterAffixSenses(
    input: ClusterAffixSensesInput = {},
  ): Promise<ClusterAffixSensesSummary> {
    const checked = clusterAffixSensesInputSchema.parse(input);
    const morphemes = await this.dataSource.query<MorphemeReference[]>(
      MORPHEMES_SQL,
      [
        checked.language,
        checked.form ?? null,
        checked.kind ?? null,
        checked.limit,
        checked.offset,
        null,
        null,
      ],
    );
    const results: AffixClustering[] = [];

    for (const morpheme of morphemes) {
      results.push(
        await this.writePlan(
          await this.planMorpheme(morpheme, checked),
          new Map(),
        ),
      );
    }

    return { affixes: results };
  }

  /** The morpheme after the one with `wordCount` words and `id`, the next in order of most words first. */
  async nextMorpheme(
    scope: {
      form: string | undefined;
      kind: string | undefined;
      language: string;
    },
    after: undefined | { id: string; wordCount: number },
  ): Promise<MorphemeReference | undefined> {
    const [morpheme] = await this.dataSource.query<MorphemeReference[]>(
      MORPHEMES_SQL,
      [
        scope.language,
        scope.form ?? null,
        scope.kind ?? null,
        1,
        0,
        after?.wordCount ?? null,
        after?.id ?? null,
      ],
    );

    return morpheme;
  }

  /** Clusters one morpheme's embedded senses and sets them against its stored senses, writing nothing. */
  async planMorpheme(
    morpheme: MorphemeReference,
    input: Checked,
  ): Promise<MorphemePlan> {
    const embedding =
      input.embeddingModel === undefined
        ? await this.soleEmbedding(morpheme.id)
        : { model: input.embeddingModel, reason: null };
    const senses =
      embedding.model === null
        ? []
        : await this.readSenses(morpheme.id, {
            maximumSenses: input.maximumSenses,
            model: embedding.model,
          });
    const skipped = this.emptyStats(morpheme, embedding);

    if (senses.length === 0) {
      return { morpheme, occurrences: [], planned: [], stats: skipped };
    }

    const occurrences = await this.dataSource.query<MorphemeOccurrence[]>(
      OCCURRENCES_SQL,
      [morpheme.id],
    );
    const induced = induceClusters(senses, occurrences, input);

    return {
      morpheme,
      occurrences,
      planned: planClusters(
        induced.clusters,
        await this.storedSenses(this.dataSource, morpheme.id),
        occurrences,
      ),
      stats: {
        ...skipped,
        assignedWords: occurrences.length - induced.unassignedWords,
        clusters: induced.clusters.length,
        droppedForAssignment: induced.droppedForAssignment,
        droppedForWords: induced.droppedForWords,
        embeddingModel: embedding.model,
        outlierSenses: induced.outlierSenses,
        sensesClustered: senses.length - induced.outlierSenses,
        skipped: false,
        skipReason: null,
        unassignedWords: induced.unassignedWords,
      },
    };
  }

  /**
   * Writes a plan in one transaction under a lock on the morpheme: the senses,
   * their members, centroids and parts of speech, and the legacy affix rows.
   * A skipped plan writes nothing. Definitions are keyed by cluster signature.
   */
  async writePlan(
    plan: MorphemePlan,
    definitions: ReadonlyMap<string, SenseDefinition>,
  ): Promise<AffixClustering> {
    if (plan.stats.skipped) {
      return plan.stats;
    }

    const unchangedClusters = await this.dataSource.transaction(
      async (manager) => {
        await manager.query("select pg_advisory_xact_lock(hashtext($1))", [
          plan.morpheme.id,
        ]);

        const kept = await this.rewrite(manager, plan, definitions);

        await manager.query(CENTROIDS_SQL, [
          plan.morpheme.id,
          plan.stats.embeddingModel,
          EMBEDDING_COLUMN_WIDTH,
        ]);

        return kept;
      },
    );

    return { ...plan.stats, unchangedClusters };
  }
}
