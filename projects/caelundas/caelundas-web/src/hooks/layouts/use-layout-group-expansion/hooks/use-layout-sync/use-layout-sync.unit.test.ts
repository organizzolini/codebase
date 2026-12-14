import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../use-layout-group-expansion.constants";

import { useLayoutSync } from "./use-layout-sync";

import type { PageData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";
import type { LayoutGroupsAction } from "../../use-layout-group-expansion.types";

const PAGE: PageData = { count: 2, limit: 1, page: 1, total: 2 };
const QUERY = { days: ["2026-03-01", "2026-03-31"] } as const;

describe(useLayoutSync, () => {
  it("registers the groups read, and hands up the top level's page", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const onPageChange = vi.fn<(page: PageData) => void>();
    const levels: UseGroupLevelsResult = {
      error: null,
      expandAll: vi.fn(),
      groups: [],
      isLoading: false,
      loadMore: vi.fn(),
      loadMoreEvents: vi.fn(),
      pages: new Map([["", PAGE]]),
      retry: vi.fn(),
    };

    renderHook(() => {
      useLayoutSync({
        levels,
        onPageChange,
        open: { dispatch, open: vi.fn(), state: INITIAL_LAYOUT_GROUPS },
        query: QUERY,
      });
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "register" }),
    );
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(PAGE);
  });

  it("hands up nothing while the top level is unread", () => {
    const onPageChange = vi.fn<(page: PageData) => void>();

    renderHook(() => {
      useLayoutSync({
        levels: {
          error: null,
          expandAll: vi.fn(),
          groups: null,
          isLoading: true,
          loadMore: vi.fn(),
          loadMoreEvents: vi.fn(),
          pages: new Map(),
          retry: vi.fn(),
        },
        onPageChange,
        open: {
          dispatch: vi.fn(),
          open: vi.fn(),
          state: INITIAL_LAYOUT_GROUPS,
        },
        query: QUERY,
      });
    });

    expect(onPageChange).not.toHaveBeenCalled();
  });
});
