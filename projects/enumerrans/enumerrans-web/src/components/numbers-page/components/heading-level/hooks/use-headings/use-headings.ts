import { use, useEffect } from "react";

import { LevelDocument } from "../../../../../../graphql/generated/operations";
import { useApiRead } from "../../../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../../../hooks/use-level-page/use-level-page";
import { toPathKey } from "../../../../hooks/use-open-paths/use-open-paths.utilities";
import { ResultsContext } from "../../../../numbers-page.constants";
import { toApiQuery } from "../../../../numbers-page.utilities";

import { toHeadingEntries } from "./use-headings.utilities";

import type {
  UseHeadingsProperties,
  UseHeadingsResult,
} from "./use-headings.types";

// 🧩 Hook

/**
 * Reads one level's headings, telling which are open and noting which are drawn.
 */
export function useHeadings(
  properties: Readonly<UseHeadingsProperties>,
): UseHeadingsResult {
  const { onChange, onTotal, path, value } = properties;

  // 🪝 Hooks
  const { query } = useLevelPage(value, path);
  const results = use(ResultsContext);
  const { data, error, isLoading, retry } = useApiRead(
    LevelDocument,
    {
      metrics: [...(value.selecting?.metrics ?? [])],
      query: toApiQuery(query, path),
    },
    results?.levels,
  );
  const drawn = results?.drawn;
  const total = data?.level.pageInfo.total;

  // 🏗 Setup
  // A failed page draws no headings of the last one.
  const read = error === undefined ? data?.level.headings : undefined;
  const headings = toHeadingEntries(read, {
    onChange,
    path,
    value,
  });

  // 💪 Handlers

  // ♻️ Lifecycle
  // Tells the total, and notes which headings are on screen, for Expand all.
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);

    const key = toPathKey(path);

    drawn?.set(
      key,
      (read ?? []).map(({ filter }) => toPathKey([...path, filter])),
    );

    return () => {
      drawn?.delete(key);
    };
  }, [drawn, onTotal, path, read, total]);

  // 🎁 Result
  return { error, headings, isLoading, retry, total };
}
