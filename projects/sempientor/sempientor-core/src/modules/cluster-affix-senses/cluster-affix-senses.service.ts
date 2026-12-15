import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";

import {
  AFFIXES_SQL,
  CENTROIDS_SQL,
  clusterAffixSensesInputSchema,
  EMBEDDINGS_SQL,
  OCCURRENCES_SQL,
  SENSES_SQL,
  STORED_SENSES_SQL,
  vectorSchema,
} from "./cluster-affix-senses.constants";
import { ClusterVectorsService } from "./modules/cluster-vectors/cluster-vectors.service";

import type {
  AffixClustering,
  AffixOccurrence,
  Assignment,
  CheckedClusterAffixSensesInput as Checked,
  ClusterAffixSensesInput,
  ClusterAffixSensesSummary,
  EmbeddedSense,
  InducedCluster,
  RewritePlan,
  StoredSense,
} from "./cluster-affix-senses.types";
import type { EntityManager } from "typeorm";

/**
 * Clusters the embedded senses of the words that bear an affix, in the first
 * 1024 dimensions, into the affix's distinct senses, assigns each occurrence to
 * one and records the word sense that placed it, then stores each sense's
 * centroid. It never calls the model.
 */
@Injectable()
export class ClusterAffixSensesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly clusterVectors: ClusterVectorsService,
    private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Clusters one affix inside the transaction that rewrites its senses, under a lock on it. */
  private async clusterAffix(
    manager: EntityManager,
    affix: { affixId: string; form: string; kind: string },
    input: Checked,
  ): Promise<AffixClustering> {
    const { affixId, form, kind } = affix;

    await manager.query("select pg_advisory_xact_lock(hashtext($1))", [
      affixId,
    ]);

    const embedding =
      input.embeddingModel === undefined
        ? await this.soleEmbedding(manager, affixId)
        : { model: input.embeddingModel, reason: null };
    const senses =
      embedding.model === null
        ? []
        : await this.readSenses(manager, affixId, {
            maximumSenses: input.maximumSenses,
            model: embedding.model,
          });
    const empty = {
      affixId,
      assignedWords: 0,
      clusters: 0,
      droppedForAssignment: 0,
      droppedForWords: 0,
      embeddingModel: embedding.model,
      form,
      kind,
      outlierSenses: 0,
      sensesClustered: 0,
      skipped: true,
      skipReason: embedding.reason ?? "no-embedded-senses",
      unassignedWords: 0,
      unchangedClusters: 0,
    } as const;

    if (senses.length === 0) {
      return empty;
    }

    const occurrences = await manager.query<AffixOccurrence[]>(
      OCCURRENCES_SQL,
      [affixId],
    );
    const induced = this.clusterVectors.induceClusters(
      senses,
      occurrences,
      input,
    );
    const unchangedClusters = await this.rewrite(
      manager,
      affixId,
      induced.clusters,
    );

    await manager.query(CENTROIDS_SQL, [
      affixId,
      embedding.model,
      EMBEDDING_COLUMN_WIDTH,
    ]);

    return {
      ...empty,
      assignedWords: occurrences.length - induced.unassignedWords,
      clusters: induced.clusters.length,
      droppedForAssignment: induced.droppedForAssignment,
      droppedForWords: induced.droppedForWords,
      outlierSenses: induced.outlierSenses,
      sensesClustered: senses.length - induced.outlierSenses,
      skipped: false,
      skipReason: null,
      unassignedWords: induced.unassignedWords,
      unchangedClusters,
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

  /** Matches each cluster to the stored sense holding its occurrences, if one does. */
  private planRewrite(
    stored: readonly StoredSense[],
    clusters: readonly InducedCluster[],
  ): RewritePlan {
    const bySignature = new Map(
      stored
        .filter(({ wordAffixIds }) => wordAffixIds.length > 0)
        .map((sense) => [sense.wordAffixIds.join(","), sense]),
    );
    const planned = clusters.map((cluster, position) => ({
      cluster,
      kept: bySignature.get(cluster.wordAffixIds.join(",")),
      position,
    }));
    const kept = planned.flatMap(({ kept: sense, position }) =>
      sense === undefined
        ? []
        : [{ id: sense.id, moved: sense.position !== position, position }],
    );

    return {
      assignments: planned.flatMap(({ cluster, kept: sense }) =>
        sense === undefined ? [] : cluster.assignments,
      ),
      fresh: planned.filter(({ kept: sense }) => sense === undefined),
      keptIds: kept.map(({ id }) => id),
      moving: kept.filter(({ moved }) => moved),
    };
  }

  /** The embedded senses of the affix's words, by sense id: a stable sample of at most `maximumSenses`. */
  private async readSenses(
    manager: EntityManager,
    affixId: string,
    { maximumSenses, model }: { maximumSenses: number; model: string },
  ): Promise<EmbeddedSense[]> {
    const rows = await manager.query<
      { position: number; senseId: string; vector: string; wordId: string }[]
    >(SENSES_SQL, [affixId, model, EMBEDDING_COLUMN_WIDTH, maximumSenses]);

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
         from unnest($1::uuid[], $2::uuid[]) as v(word_affix_id, word_sense_id)
        where t.word_affix_id = v.word_affix_id
          and t.word_sense_id is distinct from v.word_sense_id`,
      [
        assignments.map(({ wordAffixId }) => wordAffixId),
        assignments.map(({ wordSenseId }) => wordSenseId),
      ],
    );
  }

  /** Stores the clusters in order, keeping rows of identical ones; returns how many. */
  private async rewrite(
    manager: EntityManager,
    affixId: string,
    clusters: readonly InducedCluster[],
  ): Promise<number> {
    const stored = await this.storedSenses(manager, affixId);
    const plan = this.planRewrite(stored, clusters);

    await manager.query(
      `delete from morpheme_senses where affix_id = $1 and id <> all($2::uuid[])`,
      [affixId, plan.keptIds],
    );
    await this.movePositions(manager, plan.moving);
    await this.refreshWordSenses(manager, plan.assignments);
    await this.writeNew(manager, affixId, plan.fresh);

    return plan.keptIds.length;
  }

  /** The one model embedding the affix's senses; none, or a mixed state, is a reason to skip. */
  private async soleEmbedding(
    manager: EntityManager,
    affixId: string,
  ): Promise<{
    model: null | string;
    reason: "mixed-embeddings" | "no-embedded-senses" | null;
  }> {
    const rows = await manager.query<{ model: string }[]>(EMBEDDINGS_SQL, [
      affixId,
    ]);
    const [only] = rows;

    if (rows.length > 1) {
      return { model: null, reason: "mixed-embeddings" };
    }

    return { model: only?.model ?? null, reason: null };
  }

  /** The senses an affix has, each with its word affixes in ascending order. */
  private async storedSenses(
    manager: EntityManager,
    affixId: string,
  ): Promise<StoredSense[]> {
    const rows = await manager.query<
      { id: string; position: number; wordAffixIds: string[] }[]
    >(STORED_SENSES_SQL, [affixId]);

    return rows.map(({ id, position, wordAffixIds }) => ({
      id,
      position,
      wordAffixIds: wordAffixIds.toSorted(),
    }));
  }

  /** Inserts the new senses at their positions, with their occurrences. */
  private async writeNew(
    manager: EntityManager,
    affixId: string,
    fresh: readonly { cluster: InducedCluster; position: number }[],
  ): Promise<void> {
    if (fresh.length === 0) {
      return;
    }

    await manager.query(
      `insert into morpheme_senses (affix_id, position)
       select $1, p from unnest($2::int[]) as p`,
      [affixId, fresh.map(({ position }) => position)],
    );

    const members = fresh.flatMap(({ cluster, position }) =>
      cluster.assignments.map((assignment) => ({ ...assignment, position })),
    );

    await manager.query(
      `insert into morpheme_sense_members (affix_id, word_affix_id, sense_id, word_sense_id)
       select $1, v.word_affix_id, s.id, v.word_sense_id
         from unnest($2::uuid[], $3::int[], $4::uuid[]) as v(word_affix_id, position, word_sense_id)
         join morpheme_senses s on s.affix_id = $1 and s.position = v.position`,
      [
        affixId,
        members.map(({ wordAffixId }) => wordAffixId),
        members.map(({ position }) => position),
        members.map(({ wordSenseId }) => wordSenseId),
      ],
    );
  }

  // 🌎 Public Methods

  /** Clusters the named affix, or the `limit` with most words after skipping `offset`, a transaction each. */
  async clusterAffixSenses(
    input: ClusterAffixSensesInput = {},
  ): Promise<ClusterAffixSensesSummary> {
    const checked = clusterAffixSensesInputSchema.parse(input);
    const affixes = await this.dataSource.query<
      { affixId: string; form: string; kind: string }[]
    >(AFFIXES_SQL, [
      checked.language,
      checked.form ?? null,
      checked.kind ?? null,
      checked.limit,
      checked.offset,
    ]);
    const results: AffixClustering[] = [];

    for (const affix of affixes) {
      results.push(
        await this.dataSource.transaction(async (manager) =>
          this.clusterAffix(manager, affix, checked),
        ),
      );
    }

    return { affixes: results };
  }
}
