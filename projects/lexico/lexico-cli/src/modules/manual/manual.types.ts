import type {
  AdjectiveInflection,
  FormCase,
  FormGender,
  FormNumber,
  Lexeme,
} from "@codebase/lexico-db";

// 🏷️ Types

/** A curated lexeme declined by gender, case, and number. */
export interface ManualDeclinedLexeme {
  readonly declension: AdjectiveInflection["declension"];
  readonly forms: Record<
    FormGender,
    Partial<Record<FormCase, ManualFormWords>> & { nominative: ManualFormWords }
  >;
  readonly lemma: string;
  readonly partOfSpeech: Lexeme["partOfSpeech"];
  readonly translations: readonly string[];
}

/**
 * A stale manual lexeme entry to remove before re-ingesting curated content.
 */
export interface ManualDeletionLexeme {
  readonly disambiguator: number;
  readonly lemma: string;
}

/** The words of one case, by number. */
export type ManualFormWords = Record<
  FormNumber,
  readonly [string, ...string[]]
>;

/** What a manual lexeme is built from; its principal parts are name and text pairs. */
export interface ManualLexemeParts extends Pick<
  Lexeme,
  "inflection" | "lemma" | "partOfSpeech"
> {
  readonly principalParts: readonly (readonly [name: string, text: string])[];
  readonly translations: readonly string[];
}

/**
 * Praenomen abbreviation metadata used to generate manual lexeme variants.
 */
export interface ManualPraenomenAbbreviation {
  readonly feminine?: string;
  readonly masculine?: string;
}
