// ♟️ Constants

/** What a run produces: affirmations or a semantic document. */
export const GENERATION_RUN_KINDS = ["affirmations", "semantic"] as const;

/** Where a run stands: it is running until it succeeds or fails. */
export const GENERATION_RUN_STATUSES = [
  "running",
  "succeeded",
  "failed",
] as const;

/** The documents a run stores, including its analyses. */
export const RUN_DOCUMENT_KINDS = [
  "affirmations",
  "semantic",
  "source_analysis",
  "document_analysis",
] as const;

/** The pipeline step that made a model call. */
export const LANGUAGE_MODEL_CALL_STAGES = [
  "analyze_sources",
  "generate_document",
  "analyze_document",
  "generate_affirmations",
  "validate_grammar",
  "validate_subject",
  "generate_semantic_document",
] as const;

/**
 * Sampling tiers, repeated from `@codebase/inference`, which this project does
 * not import.
 */
export const LANGUAGE_MODEL_CALL_TIERS = [
  "validator",
  "analytical",
  "generative",
  "creative",
] as const;

/** What a validator checked: grammar or fit to the subject. */
export const VALIDATION_CRITERIA = ["grammar", "subject"] as const;
