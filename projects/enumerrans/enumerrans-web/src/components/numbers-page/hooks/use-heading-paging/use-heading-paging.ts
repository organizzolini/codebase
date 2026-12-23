import { use } from "react";

import { DEFAULT_PAGE_SIZE } from "@codebase/presentation";

import { ResultsContext } from "../../numbers-page.constants";
import {
  toPathKey,
  withHeadingPagination,
} from "../use-open-paths/use-open-paths.utilities";

import type { NumbersState } from "../../numbers-page.types";
import type { UseHeadingPagingResult } from "./use-heading-paging.types";

// 🧩 Hook

/**
 * Pages an opened heading, noting it to keep in view when its size changes.
 */
export function useHeadingPaging(
  value: NumbersState,
  path: readonly string[],
): UseHeadingPagingResult {
  // 🪝 Hooks
  const results = use(ResultsContext);

  // 🏗 Setup

  // 💪 Handlers
  const paginate: UseHeadingPagingResult["paginate"] = (pagination) => {
    if (pagination.size !== (value.pagination?.size ?? DEFAULT_PAGE_SIZE)) {
      results?.kept.add(toPathKey(path));
    }

    return withHeadingPagination(value, path, {
      drawn: results?.drawn ?? new Map(),
      pagination,
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { paginate };
}
