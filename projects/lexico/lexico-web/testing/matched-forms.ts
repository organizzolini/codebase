import { renderHook } from "@testing-library/react";
import * as z from "zod/mini";

import { useLexemeResults } from "../src/components/lexeme-card/hooks/use-lexeme-results/use-lexeme-results";

import type {
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../src/components/lexeme-card/lexeme-card.types";

const { toLexemeResult } = renderHook(() => useLexemeResults()).result.current;

/** The forms a search matches in a lexeme holding these, as a result shows them. */
export function matchForms(
  forms: readonly LexemeFormRow[],
  query: string,
  enclitic?: string,
): LexemeResult["matchedForms"] {
  const edges = forms.map(({ id, kind, word, ...form }) => ({
    node: { form: { __typename: kind, ...form }, id, word },
  }));
  const lexeme = z.custom<ResultNode["lexeme"]>().parse({
    id: "lexeme",
    lemma: "lemma",
    wordForms: { edges },
  });

  return toLexemeResult(
    { distance: null, enclitic: enclitic ?? null, lexeme, source: "" },
    query,
  ).matchedForms;
}
