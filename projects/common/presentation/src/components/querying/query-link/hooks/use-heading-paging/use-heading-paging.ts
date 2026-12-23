import { DEFAULT_PAGE_SIZE } from "../../../query-bar/query-bar.constants";
import { toPathKey } from "../../query-link.utilities";
import { withHeadingPagination } from "../use-open-paths/use-open-paths.utilities";

import type {
  UseHeadingPagingProperties,
  UseHeadingPagingResult,
} from "./use-heading-paging.types";

// 🧩 Hook

/**
 * Pages an opened heading, telling of a size change so that it can be kept in view.
 */
export function useHeadingPaging(
  properties: Readonly<UseHeadingPagingProperties>,
): UseHeadingPagingResult {
  const { drawn, onChange, onResize, path, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const paginate: UseHeadingPagingResult["paginate"] = (pagination) => {
    if (pagination.size !== (value.pagination?.size ?? DEFAULT_PAGE_SIZE)) {
      onResize(toPathKey(path));
    }

    onChange(withHeadingPagination(value, path, { drawn, pagination }), {
      resetScroll: false,
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { paginate };
}
