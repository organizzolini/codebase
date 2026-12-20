import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";

import {
  CENTROIDS_SQL,
  CLEAR_POSITIONS_SQL,
  clusterAffixSensesInputSchema,
  EMBEDDINGS_SQL,
  KEPT_DEFINITIONS_SQL,
  KEPT_PARTS_SQL,
  MORPHEMES_SQL,
  MOVE_TO_SQL,
  NEW_MEMBERS_SQL,
  NEW_SENSES_SQL,
  OCCURRENCES_SQL,
  REFRESH_WORD_SENSES_SQL,
  SENSES_SQL,
  STORED_SENSES_SQL,
  vectorSchema,
} from "./cluster-affix-senses.constants";
import { PlanClustersService } from "./modules/plan-clusters/plan-clusters.service";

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
  MorphemeReference,
  StoredSense,
  WriteOptions,
  WrittenPlan,
} from "./cluster-affix-senses.types";
import type { EntityManager } from "typeorm";

/**
 * Clusters each morpheme's embedded senses, in their first 1024 dimensions,
 * into distinct senses and merges near-duplicates.
 *
 * Assigns each split to one sense, recording the word sense that placed it,
 * then stores centroids and parts of speech. Never calls the model.
 */
@Injectable()
export class ClusterAffixSensesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly planClusters: PlanClustersService,
  ) {}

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

    await manager.query(CLEAR_POSITIONS_SQL, [ids]);
    await manager.query(MOVE_TO_SQL, [
      ids,
      moving.map(({ position }) => position),
    ]);
  }

  /** The planned clusters of a morpheme, each with the definition its signature was given. */
  private async plannedClusters(
    manager: EntityManager,
    plan: MorphemePlan,
    definitions: WriteOptions["definitions"],
  ): Promise<DefinedCluster[]> {
    return this.planClusters
      .planClusters(
        plan.planned.map(({ cluster }) => cluster),
        await this.storedSenses(manager, plan.morpheme.id),
        plan.occurrences,
      )
      .map((entry) => ({
        ...entry,
        definition: definitions.get(entry.signature),
      }));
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

    await manager.query(REFRESH_WORD_SENSES_SQL, [
      assignments.map(({ wordMorphemeId }) => wordMorphemeId),
      assignments.map(({ wordSenseId }) => wordSenseId),
    ]);
  }

  /** Drops the senses the plan no longer has, moves the kept ones, and refreshes their words; returns how many it kept. */
  private async retain(
    manager: EntityManager,
    morphemeId: string,
    planned: readonly DefinedCluster[],
  ): Promise<number> {
    const kept = planned.flatMap(({ kept: sense, position }) =>
      sense === undefined
        ? []
        : [{ id: sense.id, moved: sense.position !== position, position }],
    );

    await manager.query(
      `delete from morpheme_senses where morpheme_id = $1 and id <> all($2::uuid[])`,
      [morphemeId, kept.map(({ id }) => id)],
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

    return kept.length;
  }

  /** Stores the planned clusters in order, keeping rows of identical ones; returns how many it kept. */
  private async rewrite(
    manager: EntityManager,
    plan: MorphemePlan,
    { definitions, force }: WriteOptions,
  ): Promise<{ definitionsWritten: number; kept: number }> {
    const planned = await this.plannedClusters(manager, plan, definitions);
    const kept = await this.retain(manager, plan.morpheme.id, planned);
    const updated = await this.updateKept(manager, planned, force);
    const fresh = planned.filter(({ kept: sense }) => sense === undefined);

    await this.writeNew(manager, plan.morpheme.id, fresh);

    return {
      definitionsWritten:
        updated +
        fresh.filter(({ definition }) => definition !== undefined).length,
      kept,
    };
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

  /**
   * Sets kept senses' parts of speech, and their null definitions (any when
   * forced); returns how many definitions it wrote.
   */
  private async updateKept(
    manager: EntityManager,
    planned: readonly DefinedCluster[],
    force: boolean,
  ): Promise<number> {
    const kept = planned.flatMap(({ definition, kept: sense, partsOfSpeech }) =>
      sense === undefined ? [] : [{ definition, id: sense.id, partsOfSpeech }],
    );

    if (kept.length === 0) {
      return 0;
    }

    await manager.query(KEPT_PARTS_SQL, [
      kept.map(({ id }) => id),
      kept.map(({ partsOfSpeech }) => partsOfSpeech.join(",")),
    ]);

    const defined = kept.flatMap(({ definition, id }) =>
      definition === undefined ? [] : [{ definition, id }],
    );

    if (defined.length === 0) {
      return 0;
    }

    // Under the lock a sense another run defined meanwhile is left alone, unless forced.
    const [rows] = await manager.query<[{ id: string }[], number]>(
      KEPT_DEFINITIONS_SQL,
      [
        defined.map(({ id }) => id),
        defined.map(({ definition }) => definition.definition),
        defined.map(({ definition }) => definition.model),
        defined.map(({ definition }) => definition.version),
        force,
      ],
    );

    return rows.length;
  }

  /** Inserts the new senses at their positions, with their occurrences. */
  private async writeNew(
    manager: EntityManager,
    morphemeId: string,
    fresh: readonly DefinedCluster[],
  ): Promise<void> {
    if (fresh.length === 0) {
      return;
    }

    await this.writeNewSenses(manager, morphemeId, fresh);
    await this.writeNewMembers(manager, morphemeId, fresh);
  }

  /** Inserts the word morphemes the new senses cover, each at its sense's position. */
  private async writeNewMembers(
    manager: EntityManager,
    morphemeId: string,
    fresh: readonly DefinedCluster[],
  ): Promise<void> {
    const members = fresh.flatMap(({ cluster, position }) =>
      cluster.assignments.map((assignment) => ({ ...assignment, position })),
    );

    await manager.query(NEW_MEMBERS_SQL, [
      morphemeId,
      members.map(({ wordMorphemeId }) => wordMorphemeId),
      members.map(({ position }) => position),
      members.map(({ wordSenseId }) => wordSenseId),
    ]);
  }

  /** Inserts the new senses with their parts of speech and definitions. */
  private async writeNewSenses(
    manager: EntityManager,
    morphemeId: string,
    fresh: readonly DefinedCluster[],
  ): Promise<void> {
    const defined = fresh.map(({ definition }) => definition);

    await manager.query(NEW_SENSES_SQL, [
      morphemeId,
      fresh.map(({ position }) => position),
      fresh.map(({ partsOfSpeech }) => partsOfSpeech.join(",")),
      defined.map((entry) => entry?.definition ?? null),
      defined.map((entry) => entry?.model ?? null),
      defined.map((entry) => entry?.version ?? null),
    ]);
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
      const { clustering } = await this.writePlan(
        await this.planMorpheme(morpheme, checked),
      );

      results.push(clustering);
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
    const induced = this.planClusters.induceClusters(
      senses,
      occurrences,
      input,
    );

    return {
      morpheme,
      occurrences,
      planned: this.planClusters.planClusters(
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
   * Writes a plan in one locked transaction: senses, members, centroids and
   * parts of speech. A skipped plan writes nothing.
   */
  async writePlan(
    plan: MorphemePlan,
    options?: WriteOptions,
  ): Promise<WrittenPlan> {
    if (plan.stats.skipped) {
      return { clustering: plan.stats, definitionsWritten: 0 };
    }

    const { definitionsWritten, kept } = await this.dataSource.transaction(
      async (manager) => {
        await manager.query("select pg_advisory_xact_lock(hashtext($1))", [
          plan.morpheme.id,
        ]);

        const written = await this.rewrite(manager, plan, {
          definitions: options?.definitions ?? new Map(),
          force: options?.force ?? false,
        });

        await manager.query(CENTROIDS_SQL, [
          plan.morpheme.id,
          plan.stats.embeddingModel,
          EMBEDDING_COLUMN_WIDTH,
        ]);

        return written;
      },
    );

    return {
      clustering: { ...plan.stats, unchangedClusters: kept },
      definitionsWritten,
    };
  }
}
