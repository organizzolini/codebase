import { useNavigate, useSearch } from "@tanstack/react-router";

import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";

import type { UsePageQueryResult } from "./use-page-query.types";

// 🧩 Hook

/**
 * Reads the link's page and page size, the first page of the default size when absent, and writes their changes.
 */
export function usePageQuery(): UsePageQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const page = useSearch({ from: "/", select: (search) => search.page });
  const size = useSearch({
    from: "/",
    select: (search) => search["page.size"],
  });

  // 🏗 Setup
  const value = { page: page ?? 1, size: size ?? DEFAULT_PAGE_SIZE };

  // 💪 Handlers
  const onChange: UsePageQueryResult["onChange"] = (change) => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        // The first page is the default, so the link leaves it out; a new size starts over there.
        ...(change.size === undefined
          ? { page: toLinkedPage(change.page ?? value.page) }
          : { page: undefined, "page.size": change.size }),
      }),
    });
  };
  const onReset = (): void => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        page: undefined,
        "page.size": undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: value.page === 1 && value.size === DEFAULT_PAGE_SIZE,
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
