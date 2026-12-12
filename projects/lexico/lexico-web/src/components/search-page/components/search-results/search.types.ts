import type {
  LexemeFormRow,
  LexemeInflection,
} from "../../../lexeme-card/lexeme-card.types";

// 🏷️ Types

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
    principalParts: NodeEdges<{ text: string[] }>;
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
