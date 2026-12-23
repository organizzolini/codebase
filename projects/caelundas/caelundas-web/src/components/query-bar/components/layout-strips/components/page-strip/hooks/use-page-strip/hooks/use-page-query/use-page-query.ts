import { useNavigate, useSearch } from "@tanstack/react-router";

import { DEFAULT_PAGE_SIZE } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.constants";

import type { UsePageQueryResult } from "./use-page-query.types";

// 🧩 Hook

/**
 * Reads the link's page and row limit, the first page of the default limit when absent, and writes their changes.
 */
export function usePageQuery(): UsePageQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const page = useSearch({ from: "/", select: (search) => search.page });
  const limit = useSearch({ from: "/", select: (search) => search.limit });

  // 🏗 Setup
  const value = { limit: limit ?? DEFAULT_PAGE_SIZE, page: page ?? 1 };

  // 💪 Handlers
  const onChange: UsePageQueryResult["onChange"] = (change) => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        // The first page is the default, so the link leaves it out; a new limit starts over there.
        ...(change.limit === undefined
          ? { page: toLinkedPage(change.page ?? value.page) }
          : { limit: change.limit, page: undefined }),
      }),
    });
  };
  const onReset = (): void => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        limit: undefined,
        page: undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: value.page === 1 && value.limit === DEFAULT_PAGE_SIZE,
    onChange,
    onReset,
    value,
  };
}

// 🔏 Private Functions

/**
 * The page as the link holds it: the first is the default, so it is left out.
 */
function toLinkedPage(page: number): number | undefined {
  return page <= 1 ? undefined : page;
}
