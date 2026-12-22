import { useState } from "react";

import { IN_PLACE, OPEN_REFUSED_NOTICE } from "./use-open-paths.constants";
import {
  collapseLevel,
  expandLevel,
  fitOpen,
  listDrawn,
} from "./use-open-paths.utilities";

import type {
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
  const [refusal, setRefusal] = useState<{ notice: string; open: string }>();

  // 🏗 Setup
  const notice =
    refusal?.open === JSON.stringify(value.open ?? {})
      ? refusal.notice
      : undefined;

  // 💪 Handlers
  const changeQuery: UseOpenPathsResult["changeQuery"] = (next, options) => {
    const fitted = fitOpen(next);

    setRefusal(
      fitted === next
        ? undefined
        : {
            notice: OPEN_REFUSED_NOTICE,
            open: JSON.stringify(fitted.open ?? {}),
          },
    );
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

    setRefusal(
      opened === keys.length
        ? undefined
        : {
            notice: `Opened ${opened} of ${keys.length} headings. Close some to open more.`,
            open: JSON.stringify(fitted.open ?? {}),
          },
    );
    onChange(fitted, IN_PLACE);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { changeQuery, collapseAll, expandAll, notice };
}
