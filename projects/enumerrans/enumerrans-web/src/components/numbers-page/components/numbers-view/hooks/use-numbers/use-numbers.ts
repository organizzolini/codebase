import { use, useEffect } from "react";

import { NumbersDocument } from "../../../../../../graphql/generated/operations";
import { useApiRead } from "../../../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../../../hooks/use-level-page/use-level-page";
import { ResultsContext } from "../../../../numbers-page.constants";
import { toApiQuery } from "../../../../numbers-page.utilities";

import type {
  UseNumbersProperties,
  UseNumbersResult,
} from "./use-numbers.types";

// 🧩 Hook

/**
 * Reads the numbers at a path, telling their total.
 */
export function useNumbers(
  properties: Readonly<UseNumbersProperties>,
): UseNumbersResult {
  const { onTotal, path, value } = properties;

  // 🪝 Hooks
  const { query } = useLevelPage(value, path);
  const { data, error, isLoading, retry } = useApiRead(
    NumbersDocument,
    { query: toApiQuery(query, path) },
    use(ResultsContext)?.numbers,
  );
  const total = data?.numbers.pageInfo.total;

  // 🏗 Setup
  // A failed page draws none of the last one.
  const rows = error === undefined ? data?.numbers.numbers : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

  // 🎁 Result
  return { error, isLoading, retry, rows, total };
}
