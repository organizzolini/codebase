import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";

import {
  AFFIX_KINDS,
  AFFIXES_SQL,
  clusterAffixSensesInputSchema,
  EMBEDDING_MODEL_SQL,
  PARTS_SQL,
  SENSES_SQL,
  STORED_SENSES_SQL,
  vectorSchema,
} from "./cluster-affix-senses.constants";
import { induceClusters } from "./cluster-affix-senses.utilities";

import type {
  AffixClustering,
  AttestedPart,
  CheckedClusterAffixSensesInput as Checked,
  ClusterAffixSensesInput,
  ClusterAffixSensesSummary,
  EmbeddedSense,
  InducedCluster,
  StoredSense,
} from "./cluster-affix-senses.types";
import type { EntityManager } from "typeorm";

/**
 * Clusters the embedded senses of the words that bear an affix, in the first
 * 1024 dimensions, into the affix's distinct senses, and assigns each
 * occurrence of the affix to one. It never calls the model.
 */
@Injectable()
export class ClusterAffixSensesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Clusters one affix inside the transaction that rewrites its senses. */
  private async clusterAffix(
    manager: EntityManager,
    affix: { form: string; kind: string; morphemeId: string },
    input: Checked,
  ): Promise<AffixClustering> {
    const { form, kind, morphemeId } = affix;
    const model =
      input.embeddingModel ??
      (await this.embeddingModelOf(manager, morphemeId));
    const senses =
      model === null ? [] : await this.readSenses(manager, morphemeId, model);
    const empty = {
      assignedParts: 0,
      clusters: 0,
      embeddingModel: model,
      form,
      kind,
      morphemeId,
      outlierSenses: 0,
      sensesClustered: 0,
      skipped: true,
      unassignedParts: 0,
      unchangedClusters: 0,
    };

    if (senses.length === 0) {
      return empty;
    }

    const parts = await manager.query<AttestedPart[]>(PARTS_SQL, [morphemeId]);
    const induced = induceClusters(senses, parts, input);
    const unchangedClusters = await this.rewrite(
      manager,
      morphemeId,
      induced.clusters,
    );

    return {
      ...empty,
      assignedParts: parts.length - induced.unassignedParts,
      clusters: induced.clusters.length,
      outlierSenses: induced.outlierSenses,
      sensesClustered: senses.length - induced.outlierSenses,
      skipped: false,
      unassignedParts: induced.unassignedParts,
      unchangedClusters,
    };
  }

  /** The model that embedded most of the affix's senses, null if none did. */
  private async embeddingModelOf(
    manager: EntityManager,
    morphemeId: string,
  ): Promise<null | string> {
    const rows = await manager.query<{ model: string }[]>(EMBEDDING_MODEL_SQL, [
      morphemeId,
      EMBEDDING_COLUMN_WIDTH,
    ]);

    return rows[0]?.model ?? null;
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

  /** The embedded senses of the affix's words, by sense id. */
  private async readSenses(
    manager: EntityManager,
    morphemeId: string,
    model: string,
  ): Promise<EmbeddedSense[]> {
    const rows = await manager.query<
      { position: number; senseId: string; vector: string; wordId: string }[]
    >(SENSES_SQL, [morphemeId, model, EMBEDDING_COLUMN_WIDTH]);

    return rows.map(({ position, senseId, vector, wordId }) => ({
      position,
      senseId,
      vector: vectorSchema.parse(JSON.parse(vector)),
      wordId,
    }));
  }

  /** Stores the clusters in order, keeping rows of identical ones; returns how many. */
  private async rewrite(
    manager: EntityManager,
    morphemeId: string,
    clusters: readonly InducedCluster[],
  ): Promise<number> {
    const stored = await this.storedSenses(manager, morphemeId);
    const bySignature = new Map(
      stored
        .filter(({ partIds }) => partIds.length > 0)
        .map((sense) => [sense.partIds.join(","), sense]),
    );
    const planned = clusters.map((cluster, position) => ({
      cluster,
      kept: bySignature.get(cluster.partIds.join(",")),
      position,
    }));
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
    await this.writeNew(
      manager,
      morphemeId,
      planned.filter(({ kept: sense }) => sense === undefined),
    );

    return kept.length;
  }

  /** The senses a morpheme has, each with its occurrences in ascending order. */
  private async storedSenses(
    manager: EntityManager,
    morphemeId: string,
  ): Promise<StoredSense[]> {
    const rows = await manager.query<
      { id: string; partIds: string[]; position: number }[]
    >(STORED_SENSES_SQL, [morphemeId]);

    return rows.map(({ id, partIds, position }) => ({
      id,
      partIds: partIds.toSorted(),
      position,
    }));
  }

  /** Inserts the new senses at their positions, with their occurrences. */
  private async writeNew(
    manager: EntityManager,
    morphemeId: string,
    fresh: readonly { cluster: InducedCluster; position: number }[],
  ): Promise<void> {
    if (fresh.length === 0) {
      return;
    }

    await manager.query(
      `insert into morpheme_senses (morpheme_id, position)
       select $1, p from unnest($2::int[]) as p`,
      [morphemeId, fresh.map(({ position }) => position)],
    );

    const members = fresh.flatMap(({ cluster, position }) =>
      cluster.partIds.map((partId) => ({ partId, position })),
    );

    await manager.query(
      `insert into morpheme_sense_members (morpheme_id, morphemization_part_id, sense_id)
       select $1, v.part_id, s.id
         from unnest($2::uuid[], $3::int[]) as v(part_id, position)
         join morpheme_senses s on s.morpheme_id = $1 and s.position = v.position`,
      [
        morphemeId,
        members.map(({ partId }) => partId),
        members.map(({ position }) => position),
      ],
    );
  }

  // 🌎 Public Methods

  /** Clusters the named affix, or the most attested up to `limit`, a transaction each. */
  async clusterAffixSenses(
    input: ClusterAffixSensesInput = {},
  ): Promise<ClusterAffixSensesSummary> {
    const checked = clusterAffixSensesInputSchema.parse(input);
    const affixes = await this.dataSource.query<
      { form: string; kind: string; morphemeId: string }[]
    >(AFFIXES_SQL, [
      checked.language,
      [...AFFIX_KINDS],
      checked.form ?? null,
      checked.kind ?? null,
      checked.limit,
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
