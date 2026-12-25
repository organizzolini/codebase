import * as z from "zod/mini";

import {
  ConditionOperator,
  DictionaryLemmasDocument,
  LexemeCardDocument,
} from "../../../../../../../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../../../../../../../lexeme-card/lexeme-card.constants";
import {
  readApi,
  toLexemeResult,
} from "../../../../../../../lexeme-card/lexeme-card.utilities";

import type {
  LexemeResult,
  ResultNode,
} from "../../../../../../../lexeme-card/lexeme-card.types";
import type { HistoryLexemeInput } from "./history-lexeme.types";

// 🌎 Public Functions

/**
 * Reads the lexeme a history entry recorded and shapes it like a search result.
 * An entry that kept no lexeme is searched for by its word instead.
 */
export async function getHistoryLexeme(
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
