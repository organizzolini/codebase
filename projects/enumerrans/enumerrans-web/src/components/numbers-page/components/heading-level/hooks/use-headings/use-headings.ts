import { use, useEffect } from "react";

import { LevelDocument } from "../../../../../../graphql/generated/operations";
import { useApiRead } from "../../../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../../../hooks/use-level-page/use-level-page";
import { ResultsContext } from "../../../../numbers-page.constants";
import { toApiQuery, toPathKey } from "../../../../numbers-page.utilities";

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
  const { data, error } = useApiRead(LevelDocument, {
    metrics: [...value.display],
    query: toApiQuery(query, path),
  });
  const drawn = use(ResultsContext)?.drawn;
  const total = data?.level.pageInfo.total;

  // 🏗 Setup
  const headings = toHeadingEntries(data?.level.headings ?? [], {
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
      (data?.level.headings ?? []).map(({ filter }) =>
        toPathKey([...path, filter]),
      ),
    );

    return () => {
      drawn?.delete(key);
    };
  }, [data, drawn, onTotal, path, total]);

  // 🎁 Result
  return { error, headings, total };
}
