import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { startKept } from "../../use-group-levels.utilities";
import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { usePruneOpenGroups } from "./use-prune-open-groups";

import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { GroupTree } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";

const TREE: GroupTree = {
  query: { days: ["2026-03-01", "2026-03-31"] },
  store: startKept(null, 0).store,
};

/**
 * A page of a level holding the groups given, out of `total`.
 */
function level(
  parent: string,
  ids: string[],
  total = ids.length,
): GroupPageRead {
  return {
    nodes: ids.map((id) => ({
      count: 1,
      events: null,
      hasChildren: false,
      id,
      key: id,
      label: id,
      level: 0,
    })),
    page: { count: 1, limit: 100, page: 1, total },
    parent,
  };
}

describe(usePruneOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      usePruneOpenGroups(useGroupLevelStore(TREE, new Set(), undefined)),
    );

    expect(result.current).toStrictEqual({
      pruneOpenGroups: expect.any(Function),
    });
  });

  it("hands over the open ids a complete level lacks, across answers that arrive apart", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();
    const { result } = renderHook(() =>
      usePruneOpenGroups(
        useGroupLevelStore(
          TREE,
          new Set(["/0:a", "/0:a/1:gone", "/0:gone"]),
          onOpenChange,
        ),
      ),
    );

    result.current.pruneOpenGroups([level("", ["/0:a"])]);
    result.current.pruneOpenGroups([level("/0:a", [])]);

    expect(onOpenChange.mock.calls).toStrictEqual([
      [["/0:a", "/0:a/1:gone"]],
      [["/0:a"]],
    ]);
  });

  it("keeps the ids under a level with pages unread", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();
    const { result } = renderHook(() =>
      usePruneOpenGroups(
        useGroupLevelStore(TREE, new Set(["/0:later"]), onOpenChange),
      ),
    );

    result.current.pruneOpenGroups([level("", ["/0:a"], 2)]);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
