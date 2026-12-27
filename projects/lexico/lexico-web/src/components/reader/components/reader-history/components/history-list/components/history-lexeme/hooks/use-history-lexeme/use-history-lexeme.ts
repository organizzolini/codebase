import { useCallback } from "react";
import * as z from "zod/mini";

import {
  ConditionOperator,
  DictionaryLemmasDocument,
  LexemeCardDocument,
} from "../../../../../../../../../../graphql/generated/operations";
import { useLexemeResults } from "../../../../../../../../../lexeme-card/hooks/use-lexeme-results/use-lexeme-results";
import { READ_TIME_LIMIT } from "../../../../../../../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../../../../../../../lexeme-card/lexeme-card.utilities";

import type { UseLexemeResultsResult } from "../../../../../../../../../lexeme-card/hooks/use-lexeme-results/use-lexeme-results.types";
import type {
  LexemeResult,
  ResultNode,
} from "../../../../../../../../../lexeme-card/lexeme-card.types";
import type { HistoryLexemeInput } from "../../history-lexeme.types";
import type { UseHistoryLexemeResult } from "./use-history-lexeme.types";

// 🧩 Hook

/**
 * Reads the lexeme a looked up word belongs to.
 */
export function useHistoryLexeme(): UseHistoryLexemeResult {
  // 🪝 Hooks
  const { toLexemeResult } = useLexemeResults();

  // 🏗 Setup

  // 💪 Handlers
  const getHistoryLexeme = useCallback(
    async (
      input: Readonly<HistoryLexemeInput>,
      signal?: AbortSignal,
    ): Promise<LexemeResult | null> =>
      getHistoryLexemeUsing(toLexemeResult, input, signal),
    [toLexemeResult],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getHistoryLexeme };
}

// 🔏 Private Functions

/** The lemma that best matches a word, and how, or none. */
async function findBestLemma(
  word: string,
  signal: AbortSignal | undefined,
): Promise<
  undefined | { id: string; match: null | Omit<ResultNode, "lexeme"> }
> {
  const { dictionaryLemmas } = await readApi(
    DictionaryLemmasDocument,
    {
      query: {
        filtering: {
          root: {
            condition: {
              field: "text",
              operator: ConditionOperator.Matches,
              values: [word],
            },
          },
        },
        pagination: { page: 1, size: 1 },
        selecting: { attributes: [] },
      },
    },
    { signal, timeLimit: READ_TIME_LIMIT },
  );

  return dictionaryLemmas.lemmas[0];
}

/**
 * Reads the lexeme a history entry recorded and shapes it like a search result.
 * An entry that kept no lexeme is searched for by its word instead.
 */
async function getHistoryLexemeUsing(
  toLexemeResult: UseLexemeResultsResult["toLexemeResult"],
  input: Readonly<HistoryLexemeInput>,
  signal?: AbortSignal,
): Promise<LexemeResult | null> {
  const { lexemeId, word } = input;

  // A blank word matches any lemma, so there is nothing to search for.
  if (!lexemeId && word.trim() === "") return null;

  const found = lexemeId
    ? { id: lexemeId, match: null }
    : await findBestLemma(word, signal);

  if (found === undefined) return null;

  const { lexeme } = await readApi(
    LexemeCardDocument,
    { id: found.id },
    { signal, timeLimit: READ_TIME_LIMIT },
  );

  if (lexeme === null) return null;

  return toLexemeResult(
    {
      ...(found.match ?? {
        distance: null,
        enclitic: null,
        source: "WORD_EXACT",
      }),
      lexeme: z.custom<ResultNode["lexeme"]>().parse(lexeme),
    },
    word.toLowerCase(),
  );
}
