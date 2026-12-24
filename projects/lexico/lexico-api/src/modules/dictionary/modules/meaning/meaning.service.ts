import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GraphQLError } from "graphql";

import { InferenceService } from "@codebase/inference";
import {
  EMBEDDING_DIMENSIONS,
  In,
  InjectRepository,
  QueryEmbedding,
  type Repository,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { MacronsService } from "../search/modules/macrons/macrons.service";
import { SCORE_MEANING } from "../search/modules/search-matching/search-matching.constants";

import {
  MEANING_CLOSEST_LEMMAS,
  MEANING_MAXIMUM_VALUES,
  MEANING_TIME_LIMIT_MILLISECONDS,
} from "./meaning.constants";

/**
 * Matches lemmas by meaning: each wording's vector is read or asked for once, then compared in DuckDB.
 */
@Injectable()
export class MeaningService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(QueryEmbedding)
    private readonly repository: Repository<QueryEmbedding>,
    @Inject(ConfigService) private readonly configuration: ConfigService,
    @Inject(InferenceService)
    private readonly inferenceService: InferenceService,
    @Inject(MacronsService) private readonly macronsService: MacronsService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(MeaningService.name);
  }

  // 🔐 Private Fields

  /** Vectors being read or asked for, by their words. */
  private readonly pending = new Map<string, Promise<number[]>>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One request for the vectors, never retried, as a reader is waiting. */
  private async embed(model: string, words: string[]): Promise<number[][]> {
    try {
      const { output } = await this.inferenceService.embedOnce(model, words, {
        dimensions: EMBEDDING_DIMENSIONS,
        signal: AbortSignal.timeout(MEANING_TIME_LIMIT_MILLISECONDS),
      });

      if (
        output.vectors.some(({ length }) => length !== EMBEDDING_DIMENSIONS)
      ) {
        throw new Error(
          `The vectors are not ${String(EMBEDDING_DIMENSIONS)} numbers wide.`,
        );
      }

      return output.vectors;
    } catch (error) {
      const cause = error instanceof Error ? error : new Error(String(error));
      this.logger.error("💥 Failed to embed a search", cause.stack, {
        model,
        reason: cause.message,
      });
      // The cause may name the provider or the key, so the reader never sees it.
      throw new GraphQLError("Search by meaning is not available right now.", {
        extensions: { code: "MEANING_UNAVAILABLE" },
      });
    }
  }

  /** Each wording's saved vector, the rest asked for together and saved. */
  private async load(
    model: string,
    words: string[],
  ): Promise<Map<string, number[]>> {
    if (words.length === 0) return new Map();

    const saved = await this.repository.find({
      where: { model, words: In(words) },
    });
    const vectors = new Map(
      saved.map((row) => [row.words, row.embedding] as const),
    );
    const missing = words.filter((word) => !vectors.has(word));

    if (missing.length > 0) {
      const embedded = await this.embed(model, missing);
      const rows = missing.map((word, index) => ({
        embedding: embedded[index] ?? [],
        model,
        words: word,
      }));
      // Another process may have saved one meanwhile; either vector serves.
      await this.repository
        .createQueryBuilder()
        .insert()
        .values(rows)
        .orIgnore()
        .execute();
      for (const row of rows) vectors.set(row.words, row.embedding);
    }

    return vectors;
  }

  /** One wording's vector from a batch, shared until the batch ends. */
  private async share(
    word: string,
    batch: Promise<Map<string, number[]>>,
  ): Promise<number[]> {
    const vector = batch
      .then((vectors) => vectors.get(word) ?? [])
      .finally(() => this.pending.delete(word));
    this.pending.set(word, vector);

    return vector;
  }

  /** Each wording's vector, identical words in flight sharing one request. */
  private async vectorsOf(
    model: string,
    words: readonly string[],
  ): Promise<number[][]> {
    const batch = this.load(
      model,
      words.filter((word) => !this.pending.has(word)),
    );

    return Promise.all(
      words.map(
        async (word) => this.pending.get(word) ?? this.share(word, batch),
      ),
    );
  }

  // 🌎 Public Methods

  /**
   * A select of the lemmas near any value, adding its wordings to `meanings`.
   * @throws a BAD_USER_INPUT error past the most meanings a query holds.
   */
  public condition(
    meanings: string[],
    values: readonly string[],
  ): string | undefined {
    const words = new Set(
      values.map((value) =>
        this.macronsService.removeMacrons(value).replaceAll(/\s+/g, " ").trim(),
      ),
    );
    const selects = [...words].map((word) => {
      let index = meanings.indexOf(word);
      if (index === -1) index = meanings.push(word) - 1;

      return `select lexeme_id, score, latin_score from meaning_${String(index)}`;
    });

    if (meanings.length > MEANING_MAXIMUM_VALUES) {
      throw new GraphQLError(
        `A query searches by at most ${String(MEANING_MAXIMUM_VALUES)} meanings.`,
        { extensions: { code: "BAD_USER_INPUT" } },
      );
    }
    if (selects.length <= 1) return selects[0];

    const union = selects.join(" union all ");

    // Alternatives, the best score winning, as for other operators.
    return `select lexeme_id, max(score) as score, max(latin_score) as latin_score from (${union}) as alternatives group by lexeme_id`;
  }

  /**
   * One CTE a wording: its closest lemmas of the configured model, scored below text.
   * @throws a MEANING_UNAVAILABLE error when a vector cannot be had.
   */
  public async relationsOf(
    meanings: readonly string[],
    parameters: unknown[],
  ): Promise<string[]> {
    if (meanings.length === 0) return [];

    const model = this.configuration.getOrThrow<string>(
      "OPENROUTER_EMBEDDING_MODEL",
    );
    const vectors = await this.vectorsOf(model, meanings);
    const bind = (value: string): string =>
      `$${String(parameters.push(value))}::text`;
    // Cosine similarity is -1 to 1, mapped to 0 to `SCORE_MEANING`.
    const score = `(least(greatest(similarity, -1), 1) + 1) * ${String(SCORE_MEANING / 2)}`;
    const ofModel = bind(model);

    return vectors.map((vector, index) => {
      const closest = `select embeddings.lexeme_id, list_cosine_similarity(embeddings.embedding, cast(lower(${bind(JSON.stringify(vector))}) as real[])) as similarity from lexeme_embeddings as embeddings inner join lexemes as live on live.id = embeddings.lexeme_id and live.deleted_at is null where embeddings.model = ${ofModel} order by similarity desc, embeddings.lexeme_id limit ${String(MEANING_CLOSEST_LEMMAS)}`;

      return `meaning_${String(index)} as (select lexeme_id, ${score} as score, cast(null as double precision) as latin_score from (${closest}) as closest)`;
    });
  }
}
