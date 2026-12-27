import { useCallback } from "react";
import * as z from "zod/mini";

import { LexemeCardDocument } from "../../../../graphql/generated/operations";
import { useLexemeResults } from "../../../lexeme-card/hooks/use-lexeme-results/use-lexeme-results";
import { READ_TIME_LIMIT } from "../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../lexeme-card/lexeme-card.utilities";

import type { UseLexemeResultsResult } from "../../../lexeme-card/hooks/use-lexeme-results/use-lexeme-results.types";
import type {
  LexemeFormRow,
  ResultNode,
} from "../../../lexeme-card/lexeme-card.types";
import type { UseFormLoaderResult } from "./use-form-loader.types";

// 🧩 Hook

/**
 * Reads a lemma's inflected forms.
 */
export function useFormLoader(): UseFormLoaderResult {
  // 🪝 Hooks
  const { toLexemeForms } = useLexemeResults();

  // 🏗 Setup

  // 💪 Handlers
  const loadForms = useCallback(
    async (id: string, signal?: AbortSignal): Promise<LexemeFormRow[]> =>
      loadFormsUsing(toLexemeForms, id, signal),
    [toLexemeForms],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { loadForms };
}

// 🔏 Private Functions

/** A lemma's inflected forms, read when its table is first opened. */
async function loadFormsUsing(
  toLexemeForms: UseLexemeResultsResult["toLexemeForms"],
  id: string,
  signal?: AbortSignal,
): Promise<LexemeFormRow[]> {
  const { lexeme } = await readApi(
    LexemeCardDocument,
    { id },
    { signal, timeLimit: READ_TIME_LIMIT },
  );

  if (lexeme === null) return [];

  return toLexemeForms(
    z.custom<Pick<ResultNode["lexeme"], "wordForms">>().parse(lexeme),
  );
}
