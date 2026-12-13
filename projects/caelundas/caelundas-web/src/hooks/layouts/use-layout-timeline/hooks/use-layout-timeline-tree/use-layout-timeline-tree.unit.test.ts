import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  COMPACT_TREE,
  TREE,
} from "../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useTableOpen } from "../../../../query/use-group-query/hooks/use-table-open/use-table-open";

import { useLayoutTimelineTree } from "./use-layout-timeline-tree";

import type { TimelineRows } from "../../../../../components/layouts/layout-timeline/layout-timeline.types";

const ROWS: TimelineRows = {
  counts: new Map(),
  events: [],
  groups: new Map([["/0:a", { fallback: false, key: "a", level: 0 }]]),
  resources: [{ children: [], id: "/0:a", title: "a" }],
};

describe(useLayoutTimelineTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineTree({
        compact: false,
        grouping: [],
        open: useTableOpen(),
        resources: ROWS.resources,
        rows: ROWS,
      }),
    );

    expect(result.current).toStrictEqual({
      groups: {
        collapsedGroups: ["/0:a"],
        onCollapsedGroupsChange: expect.any(Function) as () => void,
        renderResourceLabel: expect.any(Function) as () => void,
      },
      panel: expect.objectContaining({
        nameColumnWidth: TREE.nameColumnWidth,
      }) as object,
      style: expect.any(Object) as object,
    });
  });

  it("gives a phone a narrow names column", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineTree({
        compact: true,
        grouping: [],
        open: useTableOpen(),
        resources: ROWS.resources,
        rows: ROWS,
      }),
    );

    expect(result.current.panel.minWidth).toBe(COMPACT_TREE.minWidth);
  });
});
