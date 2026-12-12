import { Inject, Injectable } from "@nestjs/common";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../model/model.constants";

import {
  EMBEDDING_COLUMN_WIDTH,
  EmbeddingWidthError,
  embedSensesInputSchema,
} from "./embed-senses.constants";
import {
  assertVectorWidth,
  senseDocument,
  vectorLiteral,
} from "./embed-senses.utilities";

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

      assertVectorWidth(output.vectors, dimensions);
      await this.write(senses, output.vectors, dimensions);

      return true;
    } catch (error) {
      if (error instanceof DailyQuotaExhaustedError) {
        return false;
      }

      throw error;
    }
  }

  /** Embeds batch after batch until none is pending or the quota is spent. */
  private async embedPending(
    batchSize: number,
    dimensions: number,
  ): Promise<
    Pick<EmbedSensesSummary, "batches" | "embedded" | "quotaExhausted">
  > {
    const total = { batches: 0, embedded: 0, quotaExhausted: false };
    let cursor: string | undefined;

    for (;;) {
      const senses = await this.findPending(cursor, dimensions, batchSize);

      if (senses.length === 0) {
        return total;
      }

      if (!(await this.embedBatch(senses, dimensions))) {
        return { ...total, quotaExhausted: true };
      }

      total.batches += 1;
      total.embedded += senses.length;
      cursor = senses.at(-1)?.id;
    }
  }

  /** The next senses after `cursor`, in id order, that lack a current embedding. */
  private async findPending(
    cursor: string | undefined,
    dimensions: number,
    limit: number,
  ): Promise<PendingSense[]> {
    return this.dataSource.query<PendingSense[]>(
      `select s.id, s.gloss, w.lemma, w.part_of_speech as "partOfSpeech"
         from senses s join words w on w.id = s.word_id
        where ($1::uuid is null or s.id > $1)
          and (s.embedding is null
               or s.embedding_model is distinct from $2
               or s.embedding_dimensions is distinct from $3)
        order by s.id limit $4`,
      [cursor ?? null, this.model.embeddingModel, dimensions, limit],
    );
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
        vectors.map((vector) => vectorLiteral(vector)),
        dimensions,
        this.model.embeddingModel,
        this.model.embeddingVersion,
      ],
    );
  }

  // 🌎 Public Methods

  /**
   * Embeds the pending senses in batches, each written before the next; a
   * spent daily quota ends the run with `quotaExhausted`.
   */
  async embedSenses(input: EmbedSensesInput = {}): Promise<EmbedSensesSummary> {
    const { batchSize, dimensions } = embedSensesInputSchema.parse(input);

    if (dimensions !== EMBEDDING_COLUMN_WIDTH) {
      throw new EmbeddingWidthError(dimensions);
    }

    const skipped = await this.countUpToDate(dimensions);
    const progress = await this.embedPending(batchSize, dimensions);

    return {
      ...progress,
      dimensions,
      model: this.model.embeddingModel,
      skipped,
      version: this.model.embeddingVersion,
    };
  }
}
