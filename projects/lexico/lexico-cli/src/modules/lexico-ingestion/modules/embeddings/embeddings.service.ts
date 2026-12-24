import { createHash } from "node:crypto";

import { Injectable } from "@nestjs/common";

import {
  DailyQuotaExhaustedError,
  InferenceService,
} from "@codebase/inference";
import {
  DataSource,
  EMBEDDING_DIMENSIONS,
  Lexeme,
  LexemeEmbedding,
  Translation,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import {
  EMBEDDING_TEXT_MAXIMUM_CHARACTERS,
  EMBEDDINGS_BATCH_SIZE,
  TRANSLATION_SEPARATOR,
} from "./embeddings.constants";

import type { LemmaPage, LemmaTranslations } from "./embeddings.types";

/**
 * Keeps one meaning vector for each live lemma with translations. The stored vectors are the checkpoint: a run embeds what they lack.
 */
@Injectable()
export class EmbeddingsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly inference: InferenceService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(EmbeddingsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Embeds these lemmas in one request and saves their vectors. */
  private async embedBatch(ids: string[], model: string): Promise<void> {
    const lemmas = await this.readLemmas({ ids });
    const texts = lemmas.map((lemma) => this.textOf(lemma.translations));

    if (texts.length === 0) return;

    const { output } = await this.inference.embed(model, texts, {
      dimensions: EMBEDDING_DIMENSIONS,
    });
    const wrong = output.vectors.find(
      (vector) => vector.length !== EMBEDDING_DIMENSIONS,
    );

    if (wrong) {
      throw new Error(
        `${model} returned a vector of ${wrong.length} numbers, not ${EMBEDDING_DIMENSIONS}: set OPENROUTER_EMBEDDING_MODEL to a model that does`,
      );
    }

    await this.dataSource.getRepository(LexemeEmbedding).upsert(
      lemmas.map((lemma, index) => ({
        embedding: output.vectors[index] ?? [],
        lexeme: { id: lemma.id },
        model,
        textHash: this.hashOf(texts[index] ?? ""),
      })),
      ["lexeme"],
    );
  }

  /** Embeds one batch; false once the day's requests are spent. */
  private async embedWithinQuota(
    ids: string[],
    model: string,
    progress: { done: number; left: number },
  ): Promise<boolean> {
    try {
      await this.embedBatch(ids, model);
      return true;
    } catch (error) {
      if (error instanceof DailyQuotaExhaustedError) {
        this.logger.warn(
          "⏳ Stopping, the daily quota is spent; run it again tomorrow",
          undefined,
          progress,
        );
        return false;
      }

      this.logger.warn(
        "🧭 Stopped embedding; run it again to continue",
        undefined,
        progress,
      );
      throw error;
    }
  }

  /** The lemmas whose vector is missing, or was made from another text or model. */
  private async findStale(model: string): Promise<string[]> {
    const stale: string[] = [];
    let after: string | undefined;

    do {
      const lemmas = await this.readLemmas({ after });

      for (const lemma of lemmas) {
        const hash = this.hashOf(this.textOf(lemma.translations));

        if (lemma.model !== model || lemma.textHash !== hash) {
          stale.push(lemma.id);
        }
      }

      after = lemmas.at(-1)?.id;
    } while (after !== undefined);

    return stale;
  }

  /** What tells a stored vector's text from another. */
  private hashOf(text: string): string {
    return createHash("sha256").update(text).digest("base64");
  }

  /** A page of live lemmas that have translations, in id order. */
  private async readLemmas({
    after,
    ids,
  }: LemmaPage): Promise<LemmaTranslations[]> {
    return this.dataSource.query<LemmaTranslations[]>(
      String.raw`SELECT lexeme.id, translation.translations, embedding.model, embedding.text_hash AS "textHash"
       FROM ${this.tableOf(Lexeme)} AS lexeme
       CROSS JOIN LATERAL (
         SELECT array_agg(data ORDER BY id) AS translations
         FROM ${this.tableOf(Translation)}
         WHERE lexeme_id = lexeme.id AND deleted_at IS NULL AND data ~ '\S'
       ) AS translation
       LEFT JOIN ${this.tableOf(LexemeEmbedding)} AS embedding ON embedding.lexeme_id = lexeme.id
       WHERE lexeme.deleted_at IS NULL AND translation.translations IS NOT NULL
         AND ($1::uuid IS NULL OR lexeme.id > $1)
         AND ($2::uuid[] IS NULL OR lexeme.id = ANY($2))
       ORDER BY lexeme.id
       LIMIT ${EMBEDDINGS_BATCH_SIZE}`,
      [after ?? null, ids ?? null],
    );
  }

  /** Deletes the vectors of lemmas whose translations are all gone. */
  private async removeOrphans(): Promise<void> {
    await this.dataSource.query(
      String.raw`DELETE FROM ${this.tableOf(LexemeEmbedding)} AS embedding
       WHERE NOT EXISTS (
         SELECT FROM ${this.tableOf(Translation)}
         WHERE lexeme_id = embedding.lexeme_id AND deleted_at IS NULL AND data ~ '\S'
       )`,
    );
  }

  /** The table's name, with its schema. */
  private tableOf(
    entity: typeof Lexeme | typeof LexemeEmbedding | typeof Translation,
  ): string {
    return this.dataSource.getMetadata(entity).tablePath;
  }

  /** As many whole translations as fit; one too long alone is cut short. */
  private textOf(translations: string[]): string {
    const joined = translations.join(TRANSLATION_SEPARATOR);

    if (joined.length <= EMBEDDING_TEXT_MAXIMUM_CHARACTERS) return joined;

    const end = joined.lastIndexOf(
      TRANSLATION_SEPARATOR,
      EMBEDDING_TEXT_MAXIMUM_CHARACTERS,
    );
    const whole = end > 0 ? joined.slice(0, end) : joined;

    return whole.slice(0, EMBEDDING_TEXT_MAXIMUM_CHARACTERS);
  }

  // 🌎 Public Methods

  /**
   * Embeds every stale lemma with `model`, saving each batch. A spent daily quota ends it early; any other failure throws.
   */
  async embed(model: string): Promise<void> {
    await this.removeOrphans();
    const stale = await this.findStale(model);
    const batches = Math.ceil(stale.length / EMBEDDINGS_BATCH_SIZE);
    let done = 0;

    this.logger.info("🧭 Embedding lemmas", undefined, {
      batches,
      left: stale.length,
      model,
    });

    for (let batch = 1; batch <= batches; batch += 1) {
      const ids = stale.slice(done, done + EMBEDDINGS_BATCH_SIZE);

      const progress = { done, left: stale.length - done };

      if (!(await this.embedWithinQuota(ids, model, progress))) return;

      done += ids.length;
      this.logger.info("🧭 Embedded a batch", undefined, {
        batch,
        batches,
        done,
        left: stale.length - done,
      });
    }

    this.logger.info("🧭 Embedded lemmas", undefined, { done });
  }
}
