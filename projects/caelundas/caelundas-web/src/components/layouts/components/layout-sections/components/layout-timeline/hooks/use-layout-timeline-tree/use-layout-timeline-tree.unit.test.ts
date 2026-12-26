import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutOpen } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { COMPACT_TREE, TREE } from "../../layout-timeline.constants";

import { useLayoutTimelineTree } from "./use-layout-timeline-tree";

import type { TimelineRows } from "../../layout-timeline.types";

const ROWS: TimelineRows = {
  counts: new Map(),
  events: [],
  groups: new Map([["/0:a", { fallback: false, key: "a", level: 0 }]]),
  placeholders: new Set(),
  resources: [{ children: [], id: "/0:a", title: "a" }],
};

describe(useLayoutTimelineTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineTree({
        compact: false,
        grouping: { levels: [] },
        open: useLayoutOpen(),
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
        grouping: { levels: [] },
        open: useLayoutOpen(),
        resources: ROWS.resources,
        rows: ROWS,
      }),
    );

    expect(result.current.panel.minWidth).toBe(COMPACT_TREE.minWidth);
  });

  it("keeps its panel and style until its inputs change", () => {
    const { rerender, result } = renderHook(
      ({ compact }) =>
        useLayoutTimelineTree({
          compact,
          grouping: { levels: [] },
          open: useLayoutOpen(),
          resources: ROWS.resources,
          rows: ROWS,
        }),
      { initialProps: { compact: false } },
    );
    const first = result.current;

    rerender({ compact: false });

    expect(result.current.panel).toBe(first.panel);
    expect(result.current.style).toBe(first.style);

    rerender({ compact: true });

    expect(result.current.panel).not.toBe(first.panel);
    expect(result.current.panel.minWidth).toBe(COMPACT_TREE.minWidth);
  });
});
