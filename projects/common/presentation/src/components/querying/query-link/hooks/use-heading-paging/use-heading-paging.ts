import { toPathKey } from "../../query-link.utilities";
import { useOpenFacets } from "../use-open-paths/hooks/use-open-facets/use-open-facets";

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
  const { defaultPageSize, drawn, onChange, onResize, path, value } =
    properties;

  // 🪝 Hooks
  const { withHeadingPagination } = useOpenFacets();

  // 🏗 Setup

  // 💪 Handlers
  const paginate: UseHeadingPagingResult["paginate"] = (pagination) => {
    if (pagination.size !== (value.pagination?.size ?? defaultPageSize)) {
      onResize(toPathKey(path));
    }

    const change = { defaultPageSize, drawn, pagination };

    onChange(withHeadingPagination(value, path, change), {
      resetScroll: false,
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { paginate };
}
