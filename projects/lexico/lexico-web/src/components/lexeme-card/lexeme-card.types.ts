import type { MatchedForm } from "./components/lexeme-matched-forms/lexeme-matched-forms.types";
import type { LexemePronunciation } from "./components/lexeme-pronunciations/lexeme-pronunciations.types";

// 🏷️ Types

/** A read as a server function returns it, a refusal as data. */
export type ApiAnswer<Result> =
  | { code: string | undefined; message: string }
  | { data: Result };

/**
 * What the API answers a query with.
 */
export interface ApiResponse {
  data?: unknown;
  errors?: { extensions?: { code?: string }; message: string }[];
}

/** A lexeme form and its word; fields vary by kind. */
export interface LexemeFormRow {
  case?: string;
  degree?: string;
  gender?: string;
  id: string;
  /** The kind of form, such as `NominalForm` or `FiniteVerbForm`. */
  kind: string;
  mood?: string;
  number?: string;
  person?: string;
  tense?: string;
  voice?: string;
  word: string;
}

/** A lexeme's inflection; filled fields depend on part of speech. */
export interface LexemeInflection {
  adverbType?: null | string;
  case?: null | string;
  conjugation?: null | string;
  declension?: null | string;
  degree?: null | string;
  gender?: null | string;
  other?: null | string;
}

/**
 * How a search matched a lexeme.
 */
export interface LexemeMatchInfo {
  /** For a fuzzy match, how many edits it is from the query. */
  distance?: number | undefined;
  /** For a lemma match on part of a word, how many letters it has beyond the query. */
  extraLetters?: number | undefined;
  kind: LexemeMatchKind;
}

/**
 * The ways a search can match a lexeme.
 */
export type LexemeMatchKind =
  | "contains"
  | "enclitic"
  | "exact-form"
  | "exact-lemma"
  | "fuzzy"
  | "meaning"
  | "prefix"
  | "translation-exact"
  | "translation-prefix";

/** A part of a lexeme card a reader can choose. */
export type LexemePart =
  | "etymology"
  | "frequency"
  | "inflected-forms"
  | "inflection"
  | "principal-parts"
  | "pronunciation"
  | "translations";

/**
 * One lexeme, with what a card shows of it.
 */
export interface LexemeResult {
  enclitic?: null | string;
  etymology?: null | string;
  forms?: Awaited<ReturnType<LoadLexemeForms>>;
  /** How many times the library uses the lexeme. */
  frequency?: number;
  id: string;
  inflection?: LexemeInflection | null;
  lemma: string;
  /** How a search matched this lexeme. */
  match?: LexemeMatchInfo;
  /** The written forms the search matched, each with its readings. */
  matchedForms: MatchedForm[];
  partOfSpeech: string;
  principalParts: string[];
  pronunciations: LexemePronunciation[];
  /** How the search matched this lexeme, such as `LEMMA_EXACT` or `WORD_EXACT`. */
  source?: string;
  translations: string[];
}

/**
 * Loads every form of a lexeme with the word written for it.
 */
export type LoadLexemeForms = (lexemeId: string) => Promise<LexemeFormRow[]>;

/**
 * One result as the GraphQL API returns it.
 */
export interface ResultNode {
  distance: null | number;
  enclitic: null | string;
  lexeme: {
    etymology: null | string;
    id: string;
    inflection: LexemeInflection | null;
    lemma: string;
    partOfSpeech: string;
    principalParts: NodeEdges<{ text: string[] }> | null;
    pronunciations: NodeEdges<{
      phonetic: null | string;
      variant: string;
    }> | null;
    translations: NodeEdges<{ data: string }> | null;
    wordForms: NodeEdges<FormNode> | null;
  };
  source: string;
}

/** A lexeme form as the GraphQL API returns it. */
interface FormNode {
  form: Omit<LexemeFormRow, "id" | "kind" | "word"> & { __typename: string };
  id: string;
  word: string;
}

/**
 * Relay connection edges carrying nodes of one shape.
 */
interface NodeEdges<Node> {
  edges: { node: Node }[];
}
