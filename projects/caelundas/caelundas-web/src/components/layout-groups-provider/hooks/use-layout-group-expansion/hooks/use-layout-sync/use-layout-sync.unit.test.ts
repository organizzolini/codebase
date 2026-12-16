import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../use-layout-group-expansion.constants";

import { useLayoutSync } from "./use-layout-sync";

import type { PageData } from "../../../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { LayoutGroupsAction } from "../../use-layout-group-expansion.types";
import type { UseLayoutSyncProperties } from "./use-layout-sync.types";

const PAGE: PageData = { count: 2, limit: 1, page: 1, total: 2 };
const QUERY = { days: ["2026-03-01", "2026-03-31"] } as const;

describe(useLayoutSync, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutSync({
        levels: { expandAll: vi.fn(), groups: [], pages: new Map() },
        open: {
          dispatch: vi.fn<(action: LayoutGroupsAction) => void>(),
          open: vi.fn(),
          state: INITIAL_LAYOUT_GROUPS,
        },
        query: QUERY,
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("registers the groups read, and hands up the top level's page", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const onPageChange = vi.fn<(page: PageData) => void>();
    const levels: UseLayoutSyncProperties["levels"] = {
      expandAll: vi.fn(),
      groups: [],
      pages: new Map([["", PAGE]]),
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
          expandAll: vi.fn(),
          groups: null,
          pages: new Map(),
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
