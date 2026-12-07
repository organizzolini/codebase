import type {
  Conjugation,
  NonFiniteSection,
  Selection,
  VerbFormRow,
} from "../../../components/forms/verb-forms/verb-forms.types";

// 🏷️ Types

/**
 * Narrows verb forms by selection and groups the non-finite ones.
 */
export interface UseVerbFormsResult {
  /**
   * Narrows a conjugation by the chosen voice, mood, and tense.
   */
  narrow: (rows: VerbFormRow[], selection: Selection) => Conjugation;
  /** Groups forms without a person into tables by tense, voice, or case. */
  nonFiniteSections: (rows: VerbFormRow[]) => NonFiniteSection[];
  // TODO: Declare what the hook returns.
}
