import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../../../../../testing/calendar/calendar-facets";
import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { createTagTree } from "../../../../../../../../event-group-keys.utilities";
import { useWeekEdges } from "../../../use-week-edges/use-week-edges";

import { useClusterInput } from "./use-cluster-input";

const BOTH = createRecord("both", "2026-03-04T10:00:00Z", undefined, [
  "Aspect",
  "Sign",
]);
const { addEdgeBlocks } = renderHook(() => useWeekEdges()).result.current;
const GROUPING = [{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }];
const EVENTS = [BOTH];
const OPTIONS = {
  addEdgeBlocks,
  enabled: true,
  events: EVENTS,
  firstDay: "2026-03-01",
  grouping: GROUPING,
  groups: null,
  lastDay: "2026-03-31",
  timeZone: "UTC",
};

describe(useClusterInput, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterInput(OPTIONS));

    expect(result.current).toStrictEqual({
      all: [BOTH],
      edges: { blocks: [], kept: [BOTH], origins: expect.any(Map) },
      groupOf: expect.any(Function),
    });
  });

  it("keeps its members the same across renders", () => {
    const { rerender, result } = renderHook(() => useClusterInput(OPTIONS));
    const first = result.current;

    rerender();

    expect(result.current.all).toBe(first.all);
    expect(result.current.edges).toBe(first.edges);
    expect(result.current.groupOf).toBe(first.groupOf);
  });

  it("names the event's first group of the first level", () => {
    const { result } = renderHook(() => useClusterInput(OPTIONS));

    expect(result.current.groupOf(BOTH)).toStrictEqual({
      id: "/0:id-Aspect",
      key: "id-Aspect",
      label: "Aspect",
    });
  });

  it("takes the group the tree has first, whatever the event's own order", () => {
    const groups = ["id-Sign", "id-Aspect"].map((key) => ({
      children: null,
      count: 1,
      events: null,
      hasChildren: false,
      id: `/0:${key}`,
      key,
      label: key,
      level: 0,
    }));
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, groups }),
    );

    expect(result.current.groupOf(BOTH).key).toBe("id-Sign");
  });

  it("names a derived time group by its formatted heading", () => {
    const { result } = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        events: [BOTH],
        grouping: [{ field: "month" }],
      }),
    );

    expect(result.current.groupOf(BOTH)).toStrictEqual({
      id: "/0:month_2026_03",
      key: "month_2026_03",
      label: "March 2026",
    });
  });

  it("puts an event with no key at the first level in Other", () => {
    const keyless = createRecord("none", "2026-03-04T10:00:00Z", undefined, []);
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, events: [keyless] }),
    );

    expect(result.current.groupOf(keyless)).toStrictEqual({
      id: "/0:",
      key: null,
      label: "Other",
    });
  });

  it("gives an event that crosses days as its blocks alone", () => {
    const night = createRecord(
      "night",
      "2026-03-04T22:00:00Z",
      "2026-03-05T02:00:00Z",
    );
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, events: [BOTH, night] }),
    );

    expect(result.current.all.map((event) => event.id)).toStrictEqual([
      "both",
      "edge:start:night",
      "edge:end:night",
    ]);
  });

  it("adds no block when the layout does not merge", () => {
    const night = createRecord(
      "night",
      "2026-03-04T22:00:00Z",
      "2026-03-05T02:00:00Z",
    );
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, enabled: false, events: [night] }),
    );

    expect(result.current.all).toStrictEqual([night]);
    expect(result.current.edges.blocks).toStrictEqual([]);
  });

  it("matches single explicit parent tags and depth-2 levels when tags are provided", async () => {
    const fields = createEventGroupFields(await findFixtureFacets());
    const tags = createTagTree(fields);
    const conjunct = {
      ...createRecord("conjunct", "2026-03-04T10:00:00Z", undefined, []),
      tags: [
        {
          depth: 3,
          id: "aspect_harmonic_harmonic-1_conjunct",
          name: "Conjunct",
          names: ["Aspect", "Simple", "Major", "Conjunct"],
          path: "aspect_simple_major_conjunct",
        },
      ],
    };

    const singleRoot = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        events: [conjunct],
        grouping: [{ field: "tag:*", tags: ["aspect"] }],
        tags,
      }),
    );

    expect(singleRoot.result.current.groupOf(conjunct)).toStrictEqual({
      id: "/0:aspect",
      key: "aspect",
      label: "Aspect",
    });

    const depthTwo = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        events: [conjunct],
        grouping: [{ depth: 2, field: "tag:aspect" }],
        tags,
      }),
    );

    expect(depthTwo.result.current.groupOf(conjunct)).toStrictEqual({
      id: "/0:aspect_simple_major",
      key: "aspect_simple_major",
      label: "Major",
    });
  });
});
