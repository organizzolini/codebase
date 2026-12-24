import type {
  LexemeFormRow,
  LexemeInflection,
} from "../lexeme-card/lexeme-card.types";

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

/**
 * One result as the GraphQL API returns it.
 */
export interface ResultNode {
  distance: null | number;
  enclitic: null | string;
  identifiers: string[];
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
  score: number;
  source: string;
}

/** What the page calls to change the search URL. */
export type SearchNavigate = (options: {
  replace: boolean;
  search: SearchParameters;
}) => unknown;

/**
 * The search parameters the route's URL carries.
 */
export interface SearchParameters {
  query?: string | undefined;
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
