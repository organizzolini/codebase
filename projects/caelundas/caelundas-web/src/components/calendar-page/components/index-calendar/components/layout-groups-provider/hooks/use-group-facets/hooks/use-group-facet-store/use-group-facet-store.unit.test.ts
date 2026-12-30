import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  A,
  B,
  EVENT_ONE,
  EVENT_TWO,
  EVENTS,
  facet,
  GROUPED,
  node,
  PAGE_ONE_OF_TWO,
  PAGE_TWO_OF_TWO,
  tree,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-group-facets";

import { useGroupFacetStore } from "./use-group-facet-store";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";

const NOTHING_OPEN = { onOpenChange: undefined, open: new Set<string>() };

describe(useGroupFacetStore, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupFacetStore(null, [], NOTHING_OPEN),
    );

    expect(result.current).toStrictEqual({
      store: { events: new Map(), facets: new Map(), key: "" },
    });
  });

  it("drops the open ids a complete facet lacks", () => {
    const onOpenChange = vi.fn<(open: string[]) => void>();
    const loaded = tree(GROUPED, facet("", [node(A, true)]));

    renderHook(() =>
      useGroupFacetStore(loaded, [], {
        onOpenChange,
        open: new Set([A, B]),
      }),
    );

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith([A]);
  });

  it("returns the tree's own store while nothing more is read", () => {
    const loaded = tree(GROUPED, facet("", [node(A, true)]));
    const reads: GroupBatchRead[] = [];
    const { rerender, result } = renderHook(() =>
      useGroupFacetStore(loaded, reads, NOTHING_OPEN),
    );

    rerender();

    expect(result.current).toStrictEqual({ store: loaded.store });
    expect(result.current.store).toBe(loaded.store);
  });

  it("adds the pages read, keeping a later page of events over those a facet brings", () => {
    const first = { ...EVENTS, events: [EVENT_ONE], page: PAGE_ONE_OF_TWO };
    const second = { ...EVENTS, events: [EVENT_TWO], page: PAGE_TWO_OF_TWO };
    const loaded = tree(GROUPED, facet("", [node(A, true)]));
    const reads: GroupBatchRead[] = [
      { events: [{ parent: B, read: first }], facets: [] },
      { events: [{ parent: B, read: second }], facets: [] },
      { events: [], facets: [facet(A, [node(B, false, first)])] },
    ];
    const { result } = renderHook(() =>
      useGroupFacetStore(loaded, reads, NOTHING_OPEN),
    );

    expect(result.current.store.facets.get(A)?.nodes).toHaveLength(1);
    expect(result.current.store.events.get(B)?.events).toStrictEqual([
      EVENT_ONE,
      EVENT_TWO,
    ]);
  });
});
