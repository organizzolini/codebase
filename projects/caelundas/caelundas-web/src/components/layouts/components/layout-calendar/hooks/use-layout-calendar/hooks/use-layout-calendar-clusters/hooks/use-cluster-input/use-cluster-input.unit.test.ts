import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { findFixtureAttributes } from "../../../../../../../../../../../testing/calendar/calendar-attributes";
import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useAttributeIndex } from "../../../../../use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";
import { useWeekEdges } from "../../../use-week-edges/use-week-edges";

import { useClusterInput } from "./use-cluster-input";

const BOTH = createRecord("both", "2026-03-04T10:00:00Z", undefined, [
  "Planetary",
  "Eclipse",
]);
const { createAttributeIndex } = renderHook(() => useAttributeIndex()).result
  .current;
const { addEdgeBlocks } = renderHook(() => useWeekEdges()).result.current;
const GROUPING = { facets: ["event-type"] };
const SUBTYPES = createEventGroupFields([
  valuedAttribute({
    id: "event-type",
    name: "Event Type",
    values: [
      attributeValue({
        count: 1,
        id: "event-type-planetary",
        name: "Planetary",
      }),
      attributeValue({ count: 1, id: "event-type-eclipse", name: "Eclipse" }),
    ],
  }),
]);
const EVENTS = [BOTH];
const OPTIONS = {
  addEdgeBlocks,
  attributes: createAttributeIndex(SUBTYPES),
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

  it("names the event's first group of the first facet", () => {
    const { result } = renderHook(() => useClusterInput(OPTIONS));

    expect(result.current.groupOf(BOTH)).toStrictEqual({
      id: "/0:event-type-planetary",
      key: "event-type-planetary",
      label: "Planetary",
    });
  });

  it("takes the group the tree has first, whatever the event's own order", () => {
    const groups = ["event-type-eclipse", "event-type-planetary"].map(
      (key) => ({
        children: null,
        count: 1,
        events: null,
        hasChildren: false,
        id: `/0:${key}`,
        key,
        label: key,
        level: 0,
      }),
    );
    const { result } = renderHook(() =>
      useClusterInput({ ...OPTIONS, groups }),
    );

    expect(result.current.groupOf(BOTH).key).toBe("event-type-eclipse");
  });

  it("names a derived time group by its formatted heading", () => {
    const { result } = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        events: [BOTH],
        grouping: { facets: ["month"] },
      }),
    );

    expect(result.current.groupOf(BOTH)).toStrictEqual({
      id: "/0:month-2026-03",
      key: "month-2026-03",
      label: "March 2026",
    });
  });

  it("puts an event with no key at the first facet in Other", () => {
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

  it("names a value of the grouped field from the attribute tree", async () => {
    const attributes = createAttributeIndex(
      createEventGroupFields(await findFixtureAttributes()),
    );
    const square = createRecord("square", "2026-03-04T10:00:00Z", undefined, [
      "Aspect",
    ]);
    const { result } = renderHook(() =>
      useClusterInput({
        ...OPTIONS,
        attributes,
        events: [square],
        grouping: { facets: ["event-type"] },
      }),
    );

    expect(result.current.groupOf(square)).toStrictEqual({
      id: "/0:event-type-aspect",
      key: "event-type-aspect",
      label: "Aspect",
    });
  });
});
