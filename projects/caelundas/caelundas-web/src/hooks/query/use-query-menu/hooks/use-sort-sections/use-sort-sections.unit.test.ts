import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../testing/calendar/calendar-event-query";

import { useSortSections } from "./use-sort-sections";

const { buildSortSections } = renderHook(() => useSortSections()).result
  .current;

describe(useSortSections, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortSections());

    expect(result.current).toStrictEqual({
      buildSortSections: expect.any(Function) as unknown,
      isTagSortable: expect.any(Function) as unknown,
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
      "Start",
      "End",
      "Duration",
    ]);
    expect(timings[2]?.detail).toBe("2 days");
  });

  it("adds an ascending sort after the default one", () => {
    const query = createQueryValue();
    const start = buildSortSections(QUERY_EVENT, query).timings[0];

    start?.onSelect();

    expect(query.onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "order" },
      { direction: "asc", key: "start" },
    ]);
  });

  it("shows a sort's direction and flips it", () => {
    const query = createQueryValue({
      sort: [{ direction: "asc", key: "duration" }],
    });
    const duration = buildSortSections(QUERY_EVENT, query).timings[2];

    expect(duration).toMatchObject({ checked: true, direction: "asc" });

    duration?.onSelect();

    expect(query.onSortChange).toHaveBeenCalledWith([
      { direction: "desc", key: "duration" },
    ]);
  });

  it("sorts by the tags beneath a branch tag", () => {
    const query = createQueryValue({
      sort: [{ direction: "asc", key: "end" }],
    });
    const major = buildSortSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Major",
    );

    major?.onSelect();

    expect(query.onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "end" },
      { direction: "asc", key: "tag", tag: "tag-major" },
    ]);
  });
});
