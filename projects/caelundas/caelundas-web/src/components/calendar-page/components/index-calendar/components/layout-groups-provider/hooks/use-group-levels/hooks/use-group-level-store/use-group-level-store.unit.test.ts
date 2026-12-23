import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  A,
  B,
  EVENT_ONE,
  EVENT_TWO,
  EVENTS,
  GROUPED,
  level,
  node,
  PAGE_ONE_OF_TWO,
  PAGE_TWO_OF_TWO,
  tree,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-group-levels";

import { useGroupLevelStore } from "./use-group-level-store";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";

const NOTHING_OPEN = { onOpenChange: undefined, open: new Set<string>() };

describe(useGroupLevelStore, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupLevelStore(null, [], NOTHING_OPEN),
    );

    expect(result.current).toStrictEqual({
      store: { events: new Map(), key: "", levels: new Map() },
    });
  });

  it("drops the open ids a complete level lacks", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();
    const loaded = tree(GROUPED, level("", [node(A, true)]));

    renderHook(() =>
      useGroupLevelStore(loaded, [], {
        onOpenChange,
        open: new Set([A, B]),
      }),
    );

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith([A]);
  });

  it("returns the tree's own store while nothing more is read", () => {
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const reads: GroupBatchRead[] = [];
    const { rerender, result } = renderHook(() =>
      useGroupLevelStore(loaded, reads, NOTHING_OPEN),
    );

    rerender();

    expect(result.current).toStrictEqual({ store: loaded.store });
    expect(result.current.store).toBe(loaded.store);
  });

  it("adds the pages read, keeping a later page of events over those a level brings", () => {
    const first = { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO };
    const second = { ...EVENTS, events: [EVENT_TWO], page: PAGE_TWO_OF_TWO };
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const reads: GroupBatchRead[] = [
      { events: [{ parent: B, read: first }], levels: [] },
      { events: [{ parent: B, read: second }], levels: [] },
      { events: [], levels: [level(A, [node(B, false, first)])] },
    ];
    const { result } = renderHook(() =>
      useGroupLevelStore(loaded, reads, NOTHING_OPEN),
    );

    expect(result.current.store.levels.get(A)?.nodes).toHaveLength(1);
    expect(result.current.store.events.get(B)?.events).toStrictEqual([
      EVENT_ONE,
      EVENT_TWO,
    ]);
  });
});
