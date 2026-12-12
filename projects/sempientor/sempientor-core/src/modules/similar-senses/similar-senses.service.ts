import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";
import {
  assertVectorWidth,
  vectorLiteral,
} from "../embed-senses/embed-senses.utilities";
import { MODEL } from "../model/model.constants";

import {
  CANDIDATE_COUNT,
  SEARCH_SETTINGS_SQL,
  SenseNotEmbeddedError,
  SIMILAR_SENSES_SQL,
  similarSensesInputSchema,
} from "./similar-senses.constants";

import type { Model } from "../model/model.types";
import type {
  CheckedSimilarSensesInput as ParsedInput,
  SimilarSense,
  SimilarSensesInput,
} from "./similar-senses.types";
import type { EntityManager } from "typeorm";

/**
 * Finds the senses nearest a sense, a point or a text: the HNSW index on the
 * first 1024 dimensions yields 100 candidates, which the full 4096-dimension
 * vectors re-rank. Only senses embedded by the configured model take part.
 */
@Injectable()
export class SimilarSensesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The query vector as `halfvec` text, and the sense to leave out, if any. */
  private async queryVector(
    manager: EntityManager,
    input: Exclude<ParsedInput, { text: string }>,
  ): Promise<{ exclude: null | string; vector: string }> {
    if ("point" in input) {
      return { exclude: null, vector: vectorLiteral(input.point) };
    }

    const rows = await manager.query<{ vector: string }[]>(
      `select embedding::text as vector from senses
        where id = $1 and embedding is not null
          and embedding_model = $2 and embedding_dimensions = $3`,
      [input.senseId, this.model.embeddingModel, EMBEDDING_COLUMN_WIDTH],
    );
    const row = rows[0];

    if (row === undefined) {
      throw new SenseNotEmbeddedError(input.senseId);
    }

    return { exclude: input.senseId, vector: row.vector };
  }

  /** A text as a point, embedded before any transaction is open. */
  private async textToPoint(
    input: Extract<ParsedInput, { text: string }>,
  ): Promise<{ count: number; point: number[] }> {
    const { output } = await this.model.embed([input.text], {
      dimensions: EMBEDDING_COLUMN_WIDTH,
    });

    assertVectorWidth(output.vectors, EMBEDDING_COLUMN_WIDTH);

    return { count: input.count, point: output.vectors[0] ?? [] };
  }

  // 🌎 Public Methods

  /** The `count` senses nearest the query by cosine, best first, leaving out a queried sense. */
  async findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> {
    const checked = similarSensesInputSchema.parse(input);
    const parsed =
      "text" in checked ? await this.textToPoint(checked) : checked;

    return this.dataSource.transaction(async (manager) => {
      const { exclude, vector } = await this.queryVector(manager, parsed);

      // The index scan must return as many rows as it is asked for, past the filters.
      await manager.query(SEARCH_SETTINGS_SQL, [String(CANDIDATE_COUNT)]);

      const rows = await manager.query<
        { senseId: string; similarity: number | string }[]
      >(SIMILAR_SENSES_SQL, [
        vector,
        this.model.embeddingModel,
        EMBEDDING_COLUMN_WIDTH,
        exclude,
        parsed.count,
      ]);

      return rows.map(({ senseId, similarity }) => ({
        senseId,
        similarity: Number(similarity),
      }));
    });
  }
}
