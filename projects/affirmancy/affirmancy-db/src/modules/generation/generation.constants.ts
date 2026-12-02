// ♟️ Constants

/** What a run produces: the affirmations of a subject, or its semantic document. */
export const GENERATION_RUN_KINDS = ["affirmations", "semantic"] as const;

/** Where a run stands: it is running until it succeeds or fails. */
export const GENERATION_RUN_STATUSES = [
  "running",
  "succeeded",
  "failed",
] as const;

/**
 * The document a run stores: the reference document of an affirmations run or
 * the semantic document of a semantic run, and the analyses that lead to them.
 */
export const RUN_DOCUMENT_KINDS = [
  "affirmations",
  "semantic",
  "source_analysis",
  "document_analysis",
] as const;

/** The pipeline step that made a model call, named for the Python pipeline's nodes. */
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
 * The sampling tier of a call, as `@codebase/inference` names them: validator,
 * analytical, generative and creative. This project does not depend on that
 * one, so the names are repeated here.
 */
export const LANGUAGE_MODEL_CALL_TIERS = [
  "validator",
  "analytical",
  "generative",
  "creative",
] as const;

/** What a validator checked: the grammar of an affirmation or its fit to the subject. */
export const VALIDATION_CRITERIA = ["grammar", "subject"] as const;
