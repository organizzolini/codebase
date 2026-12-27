import { useCallback } from "react";
import * as z from "zod/mini";

import { toQueryInput } from "@codebase/presentation";

import {
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
} from "../../../../graphql/generated/operations";
import { useLexemeResults } from "../../../lexeme-card/hooks/use-lexeme-results/use-lexeme-results";
import { READ_TIME_LIMIT } from "../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../lexeme-card/lexeme-card.utilities";
import { findSearch } from "../../dictionary-page.utilities";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type {
  LexemeResult,
  ResultNode,
} from "../../../lexeme-card/lexeme-card.types";
import type { ApiLemma, DictionaryCatalog } from "../../dictionary-page.types";
import type { UseDictionaryReadsResult } from "./use-dictionary-reads.types";
import type {
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the dictionary's pages of headings and lemmas.
 */
export function useDictionaryReads(): UseDictionaryReadsResult {
  // 🪝 Hooks
  const { toLexemeResult } = useLexemeResults();

  // 🏗 Setup

  // 💪 Handlers
  const toLemmaResult = useCallback(
    (lemma: ApiLemma, search: string): LexemeResult => {
      const { frequency, match } = lemma;
      const { match: matched, ...result } = toLexemeResult(
        toResultNode(lemma),
        search,
      );

      return {
        ...result,
        ...(frequency === null ? {} : { frequency }),
        ...(match === null || matched === undefined ? {} : { match: matched }),
      };
    },
    [toLexemeResult],
  );
  const toRowsReader = useCallback(
    (
      catalog: Pick<DictionaryCatalog, "search">,
    ): ((
      query: QueryState,
      path: readonly string[],
      read?: Readonly<{ signal?: AbortSignal }>,
    ) => Promise<QueryRowsAnswer<LexemeResult>>) => {
      return async (query, path, read = {}) => {
        const { dictionaryLemmas } = await readApi(
          DictionaryLemmasDocument,
          { query: toApiQuery(query, path) },
          { signal: read.signal, timeLimit: READ_TIME_LIMIT },
        );
        const search = findSearch(catalog, query).toLowerCase();

        return {
          rows: dictionaryLemmas.lemmas.map((lemma) =>
            toLemmaResult(lemma, search),
          ),
          total: dictionaryLemmas.pageInfo.total,
        };
      };
    },
    [toLemmaResult],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readLevel, toRowsReader };
}

// 🔏 Private Functions

/** One page of the headings at a path. */
async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { dictionaryLevel } = await readApi(
    DictionaryLevelDocument,
    { query: toApiQuery(query, path) },
    { signal: read.signal, timeLimit: READ_TIME_LIMIT },
  );

  return {
    headings: dictionaryLevel.headings,
    total: dictionaryLevel.pageInfo.total,
  };
}

/** The API's query for one heading's page. */
function toApiQuery(state: QueryState, path: readonly string[]): QueryInput {
  const { selecting, ...query } = toQueryInput(state);

  return z.custom<QueryInput>().parse({
    ...query,
    // A page's forms are many and slow; `loadForms` reads those opened.
    ...(selecting && {
      selecting: {
        attributes: selecting.attributes.filter(
          (attribute) => attribute !== "inflected-forms",
        ),
      },
    }),
    ...(path.length === 0 ? {} : { path }),
  });
}

/** A lemma as the search's mapping takes a result. */
function toResultNode(lemma: ApiLemma): ResultNode {
  const { match, pronunciation } = lemma;

  return {
    distance: match?.distance ?? null,
    enclitic: match?.enclitic ?? null,
    lexeme: z.custom<ResultNode["lexeme"]>().parse({
      ...lemma,
      pronunciations: pronunciation,
      wordForms: null,
    }),
    source: match?.source ?? "",
  };
}
