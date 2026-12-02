import type { PromptMessage } from "../prompt/prompt.types";
import type { AFFIRMATION_GRAPH_STATE } from "./affirmation-graph.constants";
import type {
  GeneratedAffirmation,
  GrammarCombination,
} from "./affirmation-graph.types";
import type {
  LanguageModelCallStage,
  RunDocumentKind,
  ValidationCriterion,
} from "@codebase/affirmancy-db";
import type { InferenceTier } from "@codebase/inference";

// 🏷️ Types

/** The state a node reads. */
export type AffirmationGraphState = typeof AFFIRMATION_GRAPH_STATE.State;

/** What a node returns to merge into the state. */
export type AffirmationGraphUpdate = typeof AFFIRMATION_GRAPH_STATE.Update;

/** One model call that writes text, and the document kind to store its answer as. */
export interface DocumentStep {
  readonly kind: RunDocumentKind;
  readonly messages: PromptMessage[];
  readonly stage: LanguageModelCallStage;
  readonly state: AffirmationGraphState;
  readonly tier: InferenceTier;
}

/** One check of one affirmation against one criterion. */
export interface ValidationStep {
  readonly affirmation: GeneratedAffirmation;
  readonly combination: GrammarCombination;
  readonly criterion: ValidationCriterion;
  readonly state: AffirmationGraphState;
}
