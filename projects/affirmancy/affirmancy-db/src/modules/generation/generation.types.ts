import type {
  GENERATION_RUN_KINDS,
  GENERATION_RUN_STATUSES,
  LANGUAGE_MODEL_CALL_STAGES,
  LANGUAGE_MODEL_CALL_TIERS,
  RUN_DOCUMENT_KINDS,
  VALIDATION_CRITERIA,
} from "./generation.constants";

// 🏷️ Types

/** One generated affirmation, kept whether or not it passed validation. */
export interface AddAffirmationInput {
  /** The `grammatical_combinations` row the affirmation was written for. */
  readonly grammaticalCombinationId: string;
  /** The place among the combination's affirmations in the run, from 1, across attempts. */
  readonly position: number;
  readonly text: string;
}

/** One model call and what it cost. */
export interface AddCallInput {
  readonly inputTokens: number;
  /** The model id as OpenRouter names it; the `models` row is found or created. */
  readonly model: string;
  readonly outputTokens: number;
  readonly stage: LanguageModelCallStage;
  readonly temperature: number;
  readonly tier: LanguageModelCallTier;
  readonly totalTokens: number;
}

/** A document the run produced; a run stores at most one of each kind. */
export interface AddDocumentInput {
  readonly kind: RunDocumentKind;
  readonly text: string;
}

/** A source as extracted: its place in the run and what the extractor made of it. */
export interface AddSourceInput {
  /** The name of the extractor that produced the text, such as `readability`. */
  readonly extractor: string;
  /** The place of the source in the run, from 1. */
  readonly position: number;
  readonly text: string;
  readonly title: string;
  readonly url: string;
}

/** One verdict on an affirmation. */
export interface AddValidationInput {
  /** The generation attempt of the combination, from 1, that the verdict belongs to. */
  readonly attempt: number;
  readonly criterion: ValidationCriterion;
  readonly reason?: null | string;
  readonly valid: boolean;
}

/** What a new run is for. */
export interface CreateRunInput {
  readonly kind: GenerationRunKind;
  /** The `subjects` row the run is about. */
  readonly subjectId: string;
}

/** What a run produces. */
export type GenerationRunKind = (typeof GENERATION_RUN_KINDS)[number];

/** Where a run stands. */
export type GenerationRunStatus = (typeof GENERATION_RUN_STATUSES)[number];

/** The step of the pipeline that made a call. */
export type LanguageModelCallStage =
  (typeof LANGUAGE_MODEL_CALL_STAGES)[number];

/** How freely the model was sampled. */
export type LanguageModelCallTier = (typeof LANGUAGE_MODEL_CALL_TIERS)[number];

/** The kind of a stored document. */
export type RunDocumentKind = (typeof RUN_DOCUMENT_KINDS)[number];

/** What a validator checked. */
export type ValidationCriterion = (typeof VALIDATION_CRITERIA)[number];

// 📤 Exports
