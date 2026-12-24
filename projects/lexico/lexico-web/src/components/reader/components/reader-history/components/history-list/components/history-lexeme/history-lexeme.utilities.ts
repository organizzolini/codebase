import * as z from "zod/mini";

import {
  ConditionOperator,
  DictionaryLemmasDocument,
  LexemeCardDocument,
} from "../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../../lexeme-card/lexeme-card.constants";
import { toLexemeResult } from "../../../../../../../lexeme-card/lexeme-card.utilities";

import type {
  LexemeResult,
  ResultNode,
} from "../../../../../../../lexeme-card/lexeme-card.types";
import type { HistoryLexemeInput } from "./history-lexeme.types";

// 🌎 Public Functions

/**
 * Finds the lexeme a history entry recorded and shapes it like a search result.
 * An entry that kept no lexeme is searched for by its word instead.
 */
export async function findHistoryLexeme(
  input: Readonly<HistoryLexemeInput>,
): Promise<LexemeResult | null> {
  const { lexemeId, word } = input;
  const found = lexemeId
    ? { id: lexemeId, match: null }
    : await findBestLemma(word);

  if (found === undefined) return null;

  const { lexeme } = await queryApi(LexemeCardDocument, { id: found.id });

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
): Promise<
  undefined | { id: string; match: null | Omit<ResultNode, "lexeme"> }
> {
  const { dictionaryLemmas } = await queryApi(DictionaryLemmasDocument, {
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
  });

  return dictionaryLemmas.lemmas[0];
}
