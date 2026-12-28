import { useState } from "react";

import { fitOpen } from "../../query-link.utilities";

import { useOpenLevels } from "./hooks/use-open-levels/use-open-levels";
import { IN_PLACE, OPEN_REFUSED_NOTICE } from "./use-open-paths.constants";

import type {
  Refusal,
  UseOpenPathsProperties,
  UseOpenPathsResult,
} from "./use-open-paths.types";

// 🧩 Hook

/**
 * Opens and closes headings as far as the link has room for, saying when it has none left.
 */
export function useOpenPaths(
  properties: Readonly<UseOpenPathsProperties>,
): UseOpenPathsResult {
  const { drawn, onChange, value } = properties;

  // 🪝 Hooks
  const { collapseLevel, expandLevel, listDrawn, toRefusal } = useOpenLevels();
  const open = JSON.stringify(value.open ?? {});
  const [seen, setSeen] = useState(open);
  const [refusal, setRefusal] = useState<Refusal>();

  // 🏗 Setup
  // Once the open headings move on from a refusal, it is over for good.
  if (seen !== open) {
    setSeen(open);
    if (refusal?.open !== open) setRefusal(undefined);
  }
  const notice = refusal?.open === open ? refusal.notice : undefined;

  // 💪 Handlers
  const changeQuery: UseOpenPathsResult["changeQuery"] = (next, options) => {
    const fitted = fitOpen(next);
    const text = fitted === next ? undefined : OPEN_REFUSED_NOTICE;

    setRefusal((last) => toRefusal(text, fitted, last));
    onChange(fitted, options);
  };
  const collapseAll = (level: number): void => {
    onChange(collapseLevel(value, level), IN_PLACE);
  };
  const expandAll = (level: number): void => {
    const keys = listDrawn(drawn, level);
    const fitted = fitOpen(expandLevel(value, keys));
    let opened = 0;

    for (const key of keys) {
      if (fitted.open?.[key] !== undefined) opened += 1;
    }

    const text =
      opened === keys.length
        ? undefined
        : `Opened ${opened} of ${keys.length} headings. Close some to open more.`;

    setRefusal((last) => toRefusal(text, fitted, last));
    onChange(fitted, IN_PLACE);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { changeQuery, collapseAll, expandAll, notice };
}
