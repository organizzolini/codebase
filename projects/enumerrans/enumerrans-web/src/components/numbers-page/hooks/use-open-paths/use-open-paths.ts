import { useState } from "react";

import { IN_PLACE, OPEN_REFUSED_NOTICE } from "./use-open-paths.constants";
import {
  collapseLevel,
  expandLevel,
  fitOpen,
  listDrawn,
  toRefusal,
} from "./use-open-paths.utilities";

import type { NumbersState } from "../../numbers-page.types";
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
  const refuse = (text: string | undefined, next: NumbersState): void => {
    setRefusal((last) => toRefusal(text, next, last));
  };

  // 💪 Handlers
  const changeQuery: UseOpenPathsResult["changeQuery"] = (next, options) => {
    const fitted = fitOpen(next);

    refuse(fitted === next ? undefined : OPEN_REFUSED_NOTICE, fitted);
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

    refuse(
      opened === keys.length
        ? undefined
        : `Opened ${opened} of ${keys.length} headings. Close some to open more.`,
      fitted,
    );
    onChange(fitted, IN_PLACE);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { changeQuery, collapseAll, expandAll, notice };
}
