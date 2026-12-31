import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  lastWritten,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";

import { useEventQuerySort } from "./use-event-query-sort";

const { buildSortSections } = renderHook(() => useEventQuerySort()).result
  .current;

describe(useEventQuerySort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQuerySort());

    expect(result.current).toStrictEqual({
      buildSortSections: expect.any(Function),
    });
  });

  it("lists the event's fields and values, graying the values a sort cannot rank by", () => {
    const { attributes } = buildSortSections(QUERY_EVENT, createQueryValue());

    expect(
      attributes.map((item) => [item.label, item.depth, item.disabled]),
    ).toStrictEqual([
      ["Body", 0, false],
      ["Mars", 1, true],
      ["Simple Aspect", 0, false],
      ["Conjunction", 1, true],
    ]);
  });

  it("offers the fields, and the event's own times", () => {
    const { attributes, timings } = buildSortSections(
      QUERY_EVENT,
      createQueryValue(),
    );

    expect(
      attributes
        .filter((item) => item.disabled !== true)
        .map((item) => item.label),
    ).toStrictEqual(["Body", "Simple Aspect"]);
    expect(timings.map((item) => item.label)).toStrictEqual([
      "Duration",
      "Start",
      "End",
    ]);
    expect(timings[0]?.detail).toBe("2 days");
  });

  it("adds an ascending sort after the default one", () => {
    const query = createQueryValue();
    const start = buildSortSections(QUERY_EVENT, query).timings[1];

    start?.onSelect();

    expect(lastWritten(query.onSortChange, [])).toStrictEqual([
      "start",
      [
        { field: "group", order: "ASCENDING" },
        { field: "start", order: "ASCENDING" },
      ],
    ]);
  });

  it("shows a sort's direction and flips it", () => {
    const query = createQueryValue({
      sort: [{ field: "duration", order: "ASCENDING" }],
    });
    const duration = buildSortSections(QUERY_EVENT, query).timings[0];

    expect(duration).toMatchObject({ checked: true, direction: "ASCENDING" });

    duration?.onSelect();

    expect(lastWritten(query.onSortChange, query.sort ?? [])).toStrictEqual([
      "duration",
      [{ field: "duration", order: "DESCENDING" }],
    ]);
  });

  it("sorts by a field's values", () => {
    const query = createQueryValue({
      sort: [{ field: "end", order: "ASCENDING" }],
    });
    const body = buildSortSections(QUERY_EVENT, query).attributes.find(
      (item) => item.label === "Body",
    );

    body?.onSelect();

    expect(lastWritten(query.onSortChange, query.sort ?? [])).toStrictEqual([
      "body",
      [
        { field: "end", order: "ASCENDING" },
        { field: "body", order: "ASCENDING" },
      ],
    ]);
  });
});
