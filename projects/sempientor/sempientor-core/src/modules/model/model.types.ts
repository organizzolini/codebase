import type {
  EmbeddingResult,
  EmbedOptions,
  InferenceResult,
  InferenceTier,
} from "@codebase/inference";
import type { z } from "zod";

// 🏷️ Types

/** What sempientor asks of a model: text, structure and embeddings. */
export interface Model {
  /** Embeds texts in order, all or nothing: pass slices of at most 500. */
  embed: (
    texts: string[],
    options?: EmbedOptions,
  ) => Promise<ModelResult<EmbeddingResult>>;
  /** The id of the model that embeds, to record beside each embedding. */
  readonly embeddingModel: string;
  /** Names the implementation that embeds, to record beside each embedding. */
  readonly embeddingVersion: string;
  /** Generates text at the tier's temperature. */
  generate: (
    tier: InferenceTier,
    prompt: string,
  ) => Promise<ModelResult<string>>;
  /** Generates output that satisfies the Zod schema. */
  generateStructured: <Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ) => Promise<ModelResult<Output>>;
  /** The id of the model that generates, to record. */
  readonly generationModel: string;
  /** Names the implementation that generates, to record. */
  readonly generationVersion: string;
}

/** The slice of `ConfigService` the model service reads. */
export interface ModelConfiguration {
  get: (
    key: "OPENROUTER_EMBEDDING_MODEL" | "OPENROUTER_MODEL",
  ) => string | undefined;
}

/** What a model call returned and what it cost. */
export type ModelResult<Output> = InferenceResult<Output>;

// 📤 Exports
