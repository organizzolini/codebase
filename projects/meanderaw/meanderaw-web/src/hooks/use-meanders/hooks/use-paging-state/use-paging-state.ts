import { useMemo } from "react";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type { PageWindow, PagingState } from "../../use-meanders.types";
import type { UsePagingStateResult } from "./use-paging-state.types";

// 🧩 Hook

/**
 * Reads the window showing out of the paging state.
 */
export function usePagingState(): UsePagingStateResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Reads the window showing out of the state: the meanders of its pages read, whether any waits, and the page count.
     */
    const resolvePaging = (
      first: MeandersPage,
      state: PagingState,
      size: number,
    ): {
      isLoading: boolean;
      meanders: MeandersPage["edges"][number]["node"][];
      pageCount: number;
      pages: Readonly<Record<number, MeandersPage>>;
      range: PageWindow;
    } => {
      const isCurrent = state.first === first;
      const range = isCurrent ? state.range : { first: 1, last: 1 };
      const pages = isCurrent ? state.pages : {};
      const meanders: MeandersPage["edges"][number]["node"][] = [];
      let isLoading = false;

      for (let number = range.first; number <= range.last; number += 1) {
        const page = number === 1 ? first : pages[number];

        if (page === undefined) {
          isLoading = true;
          continue;
        }

        for (const { node } of page.edges) {
          meanders.push(node);
        }
      }

      return {
        isLoading,
        meanders,
        pageCount: Math.ceil(first.totalCount / size),
        pages,
        range,
      };
    };

    return { resolvePaging };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
