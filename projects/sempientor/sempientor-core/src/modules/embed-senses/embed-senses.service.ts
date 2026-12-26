import { Inject, Injectable } from "@nestjs/common";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../model/model.constants";

import {
  embedCursorSchema,
  EMBEDDING_COLUMN_WIDTH,
  EmbeddingWidthError,
  embedSensesInputSchema,
  PENDING_SENSES_AFTER_SQL,
} from "./embed-senses.constants";
import { VectorsService } from "./modules/vectors/vectors.service";

import type { Model } from "../model/model.types";
import type {
  BatchOptions,
  EmbedSensesInput,
  EmbedSensesSummary,
  PendingSense,
  Tally,
} from "./embed-senses.types";
import type { BatchResult, BatchState } from "@codebase/inference";

/**
 * Embeds each sense, from its word, part of speech and gloss, as a graph run
 * that checkpoints every batch, recording the model and dimensions.
 *
 * A sense is left alone only when both match the configured ones, so a replaced
 * model re-embeds its rows.
 */
@Injectable()
export class EmbedSensesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly graphRuns: GraphRunsService,
    private readonly vectorsService: VectorsService,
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

  /** Embeds the batch after the cursor and stores it, then moves the cursor to its last sense; `"done"` when nothing is left. */
  private async embedNextBatch(
    { budget, cursor, processed }: BatchState,
    { batchSize, dimensions, tally }: BatchOptions,
  ): Promise<"done" | BatchResult<BatchState>> {
    const after =
      cursor === null ? undefined : embedCursorSchema.parse(JSON.parse(cursor));
    const senses = await this.dataSource.query<PendingSense[]>(
      PENDING_SENSES_AFTER_SQL,
      [
        this.model.embeddingModel,
        dimensions,
        after?.width ?? null,
        after?.id ?? null,
        budget === null ? batchSize : Math.min(batchSize, budget),
      ],
    );
    const last = senses.at(-1);

    if (last === undefined) {
      return "done";
    }

    const { output } = await this.model.embed(
      senses.map((sense) => this.vectorsService.senseDocument(sense)),
      { dimensions },
    );

    this.vectorsService.assertVectorWidth(output.vectors, dimensions);
    await this.write(senses, output.vectors, dimensions);

    tally.batches += 1;
    tally.embedded += senses.length;

    return {
      cursor: JSON.stringify({ id: last.id, width: last.width }),
      processed: processed + senses.length,
    };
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
        vectors.map((vector) => this.vectorsService.vectorLiteral(vector)),
        dimensions,
        this.model.embeddingModel,
        this.model.embeddingVersion,
      ],
    );
  }

  // 🌎 Public Methods

  /**
   * Embeds up to `limit` senses per call; a spent quota or budget leaves the
   * run unfinished for the next call to resume.
   */
  async embedSenses(input: EmbedSensesInput = {}): Promise<EmbedSensesSummary> {
    const { batchSize, dimensions, limit } =
      embedSensesInputSchema.parse(input);

    if (dimensions !== EMBEDDING_COLUMN_WIDTH) {
      throw new EmbeddingWidthError(dimensions);
    }

    const skipped = await this.countUpToDate(dimensions);
    const tally: Tally = { batches: 0, embedded: 0 };
    const graph = await this.graphRuns.batchLoop<BatchState>({
      nextBatch: async (state) =>
        this.embedNextBatch(state, { batchSize, dimensions, tally }),
    });
    const outcome = await this.graphRuns.run(
      graph,
      {
        arguments: { dimensions, model: this.model.embeddingModel },
        command: "embed",
      },
      { budget: limit ?? null, initial: { cursor: null, processed: 0 } },
    );

    return {
      batches: tally.batches,
      dimensions,
      embedded: tally.embedded,
      finished: outcome.finished,
      model: this.model.embeddingModel,
      quotaExhausted: outcome.stoppedBy === "quota",
      resumed: outcome.resumed,
      skipped,
      version: this.model.embeddingVersion,
    };
  }
}
