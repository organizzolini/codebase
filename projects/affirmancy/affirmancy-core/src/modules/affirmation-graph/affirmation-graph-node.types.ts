import type { PromptMessage } from "../prompt/prompt.types";
import type { ModelCall } from "../research-graph/research-graph-call.types";
import type { AFFIRMATION_GRAPH_STATE } from "./affirmation-graph.constants";
import type {
  GrammarCombination,
  ValidationCriterion,
} from "./affirmation-graph.types";
import type { InferenceTier } from "@codebase/inference";

// 🏷️ Types

/** The state a node reads. */
export type AffirmationGraphState = typeof AFFIRMATION_GRAPH_STATE.State;

/** What a node returns to merge into the state. */
export type AffirmationGraphUpdate = typeof AFFIRMATION_GRAPH_STATE.Update;

/** A text-writing model call's answer and the record of the call. */
export interface DocumentResult {
  readonly call: ModelCall;
  readonly text: string;
}

/** A text-writing model call. */
export interface DocumentStep {
  readonly messages: PromptMessage[];
  readonly stage: string;
  readonly tier: InferenceTier;
}

/** One check of one affirmation against one criterion. */
export interface ValidationStep {
  readonly combination: GrammarCombination;
  readonly criterion: ValidationCriterion;
  readonly state: AffirmationGraphState;
  readonly text: string;
}
