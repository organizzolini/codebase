import { Inject, Injectable } from "@nestjs/common";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../model/model.constants";

import {
  EMBEDDING_COLUMN_WIDTH,
  EmbeddingWidthError,
  embedSensesInputSchema,
  PENDING_SENSE_IDS_SQL,
  PENDING_SENSES_SQL,
} from "./embed-senses.constants";
import { senseDocument } from "./embed-senses.utilities";

import type { Model } from "../model/model.types";
import type {
  EmbedSensesInput,
  EmbedSensesSummary,
  PendingSense,
} from "./embed-senses.types";

/**
 * Embeds each sense from `word (part of speech): gloss` into its vector column
 * with the model and dimensions it records. A sense is left alone only when
 * both match the configured ones, so a replaced model re-embeds its own rows.
 */
@Injectable()
export class EmbedSensesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many senses already carry an embedding by the configured model and dimensions. */
  private async countUpToDate(dimensions: number): Promise<number> {
    const rows = await this.dataSource.query<{ count: string }[]>(
      `select count(*) as count from senses
        where embedding is not null
          and embedding_model = $1 and embedding_dimensions = $2`,
      [this.model.embeddingModel, dimensions],
    );

    return Number(rows[0]?.count);
  }

  /** Sends one batch and stores it; false when the daily quota refused it. */
  private async embedBatch(
    senses: PendingSense[],
    dimensions: number,
  ): Promise<boolean> {
    try {
      const { output } = await this.model.embed(
        senses.map((sense) => senseDocument(sense)),
        { dimensions },
      );

      this.assertVectorWidth(output.vectors, dimensions);
      await this.write(senses, output.vectors, dimensions);

      return true;
    } catch (error) {
      if (error instanceof DailyQuotaExhaustedError) {
        return false;
      }

      throw error;
    }
  }

  /** Embeds the given senses batch by batch until all are done or the quota is spent. */
  private async embedPending(
    ids: readonly string[],
    batchSize: number,
    dimensions: number,
  ): Promise<
    Pick<EmbedSensesSummary, "batches" | "embedded" | "quotaExhausted">
  > {
    const total = { batches: 0, embedded: 0, quotaExhausted: false };

    for (let start = 0; start < ids.length; start += batchSize) {
      const senses = await this.dataSource.query<PendingSense[]>(
        PENDING_SENSES_SQL,
        [ids.slice(start, start + batchSize)],
      );

      if (!(await this.embedBatch(senses, dimensions))) {
        return { ...total, quotaExhausted: true };
      }

      total.batches += 1;
      total.embedded += senses.length;
    }

    return total;
  }

  /** The ids of the senses to embed: those lacking a current embedding, after skipping `offset` of them, up to `limit`. */
  private async findPendingIds(
    dimensions: number,
    offset: number,
    limit: number | undefined,
  ): Promise<string[]> {
    const rows = await this.dataSource.query<{ id: string }[]>(
      PENDING_SENSE_IDS_SQL,
      [this.model.embeddingModel, dimensions, offset, limit ?? null],
    );

    return rows.map(({ id }) => id);
  }

  /** Stores one batch's vectors and what produced them, in a single statement. */
  private async write(
    senses: PendingSense[],
    vectors: number[][],
    dimensions: number,
  ): Promise<void> {
    await this.dataSource.query(
      `update senses
          set embedding = v.embedding::halfvec(${EMBEDDING_COLUMN_WIDTH}),
              embedding_dimensions = $3, embedding_model = $4,
              embedding_version = $5, updated_at = now()
         from unnest($1::uuid[], $2::text[]) as v(id, embedding)
        where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        vectors.map((vector) => this.vectorLiteral(vector)),
        dimensions,
        this.model.embeddingModel,
        this.model.embeddingVersion,
      ],
    );
  }

  // 🌎 Public Methods

  /** Throws unless every vector fits `width`, so nothing half-fitting is stored. */
  assertVectorWidth(
    vectors: readonly (readonly number[])[],
    width: number,
  ): void {
    for (const vector of vectors) {
      if (vector.length !== width) {
        throw new EmbeddingWidthError(vector.length);
      }
    }
  }

  /** Embeds a slice of the pending senses in batches, each written before the next; a spent quota sets `quotaExhausted`. */
  async embedSenses(input: EmbedSensesInput = {}): Promise<EmbedSensesSummary> {
    const { batchSize, dimensions, limit, offset } =
      embedSensesInputSchema.parse(input);

    if (dimensions !== EMBEDDING_COLUMN_WIDTH) {
      throw new EmbeddingWidthError(dimensions);
    }

    const skipped = await this.countUpToDate(dimensions);
    const ids = await this.findPendingIds(dimensions, offset, limit);
    const progress = await this.embedPending(ids, batchSize, dimensions);

    return {
      ...progress,
      dimensions,
      model: this.model.embeddingModel,
      skipped,
      version: this.model.embeddingVersion,
    };
  }

  /** A vector as the text Postgres reads into a `halfvec`. */
  vectorLiteral(vector: readonly number[]): string {
    return `[${vector.join(",")}]`;
  }
}
