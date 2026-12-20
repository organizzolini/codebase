import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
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

  it("lists the whole tag tree, graying the tags a sort cannot rank by", () => {
    const { tags } = buildSortSections(QUERY_EVENT, createQueryValue());

    expect(
      tags.map((item) => [item.label, item.depth, item.disabled]),
    ).toStrictEqual([
      ["Body", 0, false],
      ["Mars", 1, true],
      ["Aspect", 0, false],
      ["Simple", 1, false],
      ["Major", 2, false],
      ["Conjunct", 3, true],
    ]);
  });

  it("offers the roots and the branch tags, and the event's own times", () => {
    const { tags, timings } = buildSortSections(
      QUERY_EVENT,
      createQueryValue(),
    );

    expect(
      tags.filter((item) => item.disabled !== true).map((item) => item.label),
    ).toStrictEqual(["Body", "Aspect", "Simple", "Major"]);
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

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "ASC", sortKey: "ORDER" },
      { sortDirection: "ASC", sortKey: "START" },
    ]);
  });

  it("shows a sort's direction and flips it", () => {
    const query = createQueryValue({
      sort: [{ sortDirection: "ASC", sortKey: "DURATION" }],
    });
    const duration = buildSortSections(QUERY_EVENT, query).timings[0];

    expect(duration).toMatchObject({ checked: true, direction: "ASC" });

    duration?.onSelect();

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "DURATION" },
    ]);
  });

  it("sorts by the tags beneath a branch tag", () => {
    const query = createQueryValue({
      sort: [{ sortDirection: "ASC", sortKey: "END" }],
    });
    const major = buildSortSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Major",
    );

    major?.onSelect();

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "ASC", sortKey: "END" },
      { sortDirection: "ASC", sortKey: "TAG", tag: "aspect_simple_major" },
    ]);
  });
});
