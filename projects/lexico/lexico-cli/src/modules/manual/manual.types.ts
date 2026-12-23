import type { FormCase, FormGender, FormNumber } from "@codebase/lexico-db";

// 🏷️ Types

/** The words of a manual lexeme's adjectival forms, by gender, case, and number. */
export type ManualAdjectivalForms = Partial<
  Record<
    FormGender,
    Partial<Record<FormCase, Partial<Record<FormNumber, string[]>>>>
  >
>;

/**
 * A stale manual lexeme entry to remove before re-ingesting curated content.
 */
export interface ManualDeletionLexeme {
  readonly disambiguator: number;
  readonly lemma: string;
}

/**
 * Praenomen abbreviation metadata used to generate manual lexeme variants.
 */
export interface ManualPraenomenAbbreviation {
  readonly feminine?: string;
  readonly masculine?: string;
}
