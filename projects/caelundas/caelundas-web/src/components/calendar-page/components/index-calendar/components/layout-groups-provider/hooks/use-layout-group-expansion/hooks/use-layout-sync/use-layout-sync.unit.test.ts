import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_LAYOUT_GROUPS } from "../../use-layout-group-expansion.constants";

import { useLayoutSync } from "./use-layout-sync";

import type { LayoutGroupsAction } from "../../use-layout-group-expansion.types";
import type { UseLayoutSyncProperties } from "./use-layout-sync.types";

const QUERY = { days: ["2026-03-01", "2026-03-31"] } as const;

describe(useLayoutSync, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutSync({
        levels: { expandAll: vi.fn(), groups: [] },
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

  it("registers the groups read", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const levels: UseLayoutSyncProperties["levels"] = {
      expandAll: vi.fn(),
      groups: [],
    };

    renderHook(() => {
      useLayoutSync({
        levels,
        open: { dispatch, open: vi.fn(), state: INITIAL_LAYOUT_GROUPS },
        query: QUERY,
      });
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "register" }),
    );
  });

  it("registers nothing to reset for a layout that holds no tree", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();

    renderHook(() => {
      useLayoutSync({
        levels: { expandAll: vi.fn(), groups: null },
        open: { dispatch, open: vi.fn(), state: INITIAL_LAYOUT_GROUPS },
        query: undefined,
      });
    });

    expect(dispatch).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: "reset" }),
    );
  });
});
