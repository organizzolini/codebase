import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { isOpenAt } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { CLUSTER_ID_PREFIX } from "../../../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";
import { useGroupBlock } from "../../../../../use-group-block/use-group-block";

import { useOpenBlocks } from "./use-open-blocks";

import type {
  UseOpenBlocksProperties,
  UseOpenBlocksResult,
} from "./use-open-blocks.types";

const { clearPlaces, setOpenAt } = renderHook(() => useOpenPlaces()).result
  .current;

const MEMBERS = [
  createRecord("a", "2026-03-04T10:00:00Z", "2026-03-04T10:05:00Z"),
  createRecord("b", "2026-03-04T10:01:00Z", "2026-03-04T10:06:00Z"),
];
const CLUSTER = {
  ...createRecord(
    `${CLUSTER_ID_PREFIX}a`,
    "2026-03-04T10:00:00Z",
    "2026-03-04T10:06:00Z",
  ),
};
const { placeSpans } = renderHook(() => useGroupBlock()).result.current;
const GROUP = { id: "/0:aries", key: "aries", label: "Aries" };
const PROPERTIES = {
  events: [CLUSTER],
  facets: 0,
  groups: new Map([[CLUSTER.id, GROUP]]),
  members: new Map([[CLUSTER.id, MEMBERS]]),
  opening: {
    expanded: new Set<string>(),
    toggle: (): void => {},
  },
  placeSpans,
};

/** The blocks over open groups a press changes, as the calendar's are. */
function useSharedBlocks(
  open: readonly string[] = [],
  overrides: Partial<UseOpenBlocksProperties> = {},
): UseOpenBlocksResult & { closeAll: () => void } {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(open),
  );
  const blocks = useOpenBlocks({
    ...PROPERTIES,
    ...overrides,
    opening: {
      expanded,
      toggle: (place, id) => {
        setExpanded((previous) =>
          setOpenAt(previous, `${place}${id}`, !isOpenAt(previous, place, id)),
        );
      },
    },
  });

  return {
    ...blocks,
    closeAll: () => {
      setExpanded((previous) => clearPlaces(previous, [0], false));
    },
  };
}

describe(useOpenBlocks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenBlocks(PROPERTIES));

    expect(result.current).toStrictEqual({
      expanded: new Set(),
      handleEventClick: expect.any(Function),
      shown: [CLUSTER],
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useOpenBlocks(PROPERTIES));
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  it("opens a pressed cluster and grows its block, and closes it when pressed again", () => {
    const { result } = renderHook(() => useSharedBlocks());
    const press = (): void => {
      result.current.handleEventClick({ eventId: CLUSTER.id } as never);
    };

    act(press);

    expect(result.current.expanded.has(CLUSTER.id)).toBe(true);
    expect(result.current.shown[0]?.end.getTime() ?? 0).toBeGreaterThan(
      CLUSTER.end.getTime(),
    );

    act(press);

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens with its group open everywhere, and closes alone", () => {
    const { result } = renderHook(() => useSharedBlocks([GROUP.id]));

    expect(result.current.expanded.has(CLUSTER.id)).toBe(true);

    act(() => {
      result.current.handleEventClick({ eventId: CLUSTER.id } as never);
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("closes what was pressed open when every group closes", () => {
    const { result } = renderHook(() => useSharedBlocks());

    act(() => {
      result.current.handleEventClick({ eventId: CLUSTER.id } as never);
    });
    act(() => {
      result.current.closeAll();
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("ignores a press on an event that is no cluster", () => {
    const toggle = vi.fn<(place: string, id: string) => void>();
    const { result } = renderHook(() =>
      useOpenBlocks({
        ...PROPERTIES,
        opening: { expanded: new Set(), toggle },
      }),
    );

    act(() => {
      result.current.handleEventClick({ eventId: "plain" } as never);
    });

    expect(toggle).not.toHaveBeenCalled();
  });

  describe("block size", () => {
    const SHORT = [
      createRecord("s1", "2026-03-04T10:00:00Z", "2026-03-04T10:05:00Z"),
      createRecord("s2", "2026-03-04T10:00:00Z", "2026-03-04T10:05:00Z"),
    ];
    const grownMinutes = (facets: number, members: typeof MEMBERS): number => {
      const { result } = renderHook(() =>
        useSharedBlocks([], {
          facets,
          members: new Map([[CLUSTER.id, members]]),
        }),
      );

      act(() => {
        result.current.handleEventClick({ eventId: CLUSTER.id } as never);
      });

      return (
        ((result.current.shown[0]?.end.getTime() ?? 0) -
          CLUSTER.start.getTime()) /
        60_000
      );
    };

    it("is the header and the room the events take, so a short span still fits its cards", () => {
      // Two overlapping short events side by side need one card's height.
      expect(grownMinutes(0, SHORT)).toBe(36 + 23);
    });

    it("adds a header for each nested facet, and stops at the cap", () => {
      expect(grownMinutes(1, SHORT)).toBe(36 * 2 + 23);

      const long = [
        createRecord("l", "2026-03-04T10:00:00Z", "2026-03-04T23:00:00Z"),
      ];

      expect(grownMinutes(0, long)).toBe(600);
    });
  });
});
