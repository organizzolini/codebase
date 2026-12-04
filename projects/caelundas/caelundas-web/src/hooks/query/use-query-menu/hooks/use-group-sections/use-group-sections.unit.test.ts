import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../testing/calendar/calendar-event-query";

import { useGroupSections } from "./use-group-sections";

const { buildGroupSections } = renderHook(() => useGroupSections()).result
  .current;

describe(useGroupSections, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSections());

    expect(result.current).toStrictEqual({
      buildGroupSections: expect.any(Function) as unknown,
      isTagGroupable: expect.any(Function) as unknown,
      splitTag: expect.any(Function) as unknown,
    });
  });

  it("lists the event's tags and the periods of its start and end", () => {
    const { tags, timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue(),
    );

    expect(tags.map((item) => item.label)).toStrictEqual([
      "Body",
      "Mars",
      "Aspect",
      "Simple",
      "Major",
      "Conjunct",
    ]);
    expect(timings).toHaveLength(14);
    expect(timings[0]).toMatchObject({
      detail: "2026",
      label: "Start · Year",
    });
    expect(timings[13]).toMatchObject({ detail: "3 PM", label: "End · Hour" });
  });

  it("enables every tag, as a grouping holds explicit tag sets", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(tags.every((item) => item.disabled === false)).toBe(true);
  });

  it("ticks the tags the default's root levels group by, the first level of each root", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(
      tags.filter((item) => item.checked).map((item) => item.label),
    ).toStrictEqual(["Mars", "Simple"]);
  });

  it("appends a period as the innermost level", () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:root-body" }],
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "end-month",
    );

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:root-body", tags: ["tag-sun", "tag-mars"] },
      { field: "end-month" },
    ]);
  });

  it("moves a period already grouped to the end", () => {
    const query = createQueryValue({
      grouping: [{ field: "month" }, { field: "tag:root-body" }],
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "month",
    );

    expect(month?.checked).toBe(true);

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:root-body", tags: ["tag-sun", "tag-mars"] },
      { field: "month" },
    ]);
  });

  it("groups by a branch tag itself, never by the tags beneath it", () => {
    const query = createQueryValue({
      grouping: [{ field: "end-day" }],
      isDefaultGrouping: false,
    });
    const major = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Major",
    );

    major?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "end-day" },
      { field: "tag:root-aspect", tags: ["tag-major"] },
    ]);
  });

  it("gives every parent row a split button and no leaf one", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(
      tags.filter((item) => item.split !== undefined).map((item) => item.label),
    ).toStrictEqual(["Body", "Aspect", "Simple", "Major"]);
  });

  it("picks every leaf beneath a parent from its split button, apart from the parent's own pick", () => {
    const query = createQueryValue({
      grouping: [{ field: "end-day" }],
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Body",
    );

    expect(body?.split).toMatchObject({ level: "none", picked: 0, total: 2 });
    expect(body?.checked).toBe(false);

    body?.split?.onToggle();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "end-day" },
      { field: "tag:root-body", tags: ["tag-sun", "tag-mars"] },
    ]);
  });

  it("presses the split button once every leaf is grouped by, and clears them on a second press", () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:root-body", tags: ["tag-sun", "tag-mars"] }],
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Body",
    );

    expect(body?.split).toMatchObject({ level: "all", picked: 2, total: 2 });
    // The root's own box is untouched by its leaves being picked.
    expect(body?.checked).toBe(false);

    body?.split?.onToggle();

    expect(query.onGroupingChange).toHaveBeenCalledWith([]);
  });

  it("grays a tag the Group menu does not offer", () => {
    const query = createQueryValue();
    const [body] = query.fields;

    if (body !== undefined) {
      body.menus = { ...body.menus, isGroupable: false };
    }

    const tags = buildGroupSections(QUERY_EVENT, query).tags;

    expect(tags.find((item) => item.label === "Body")?.disabled).toBe(true);
    expect(tags.find((item) => item.label === "Mars")?.disabled).toBe(false);
  });
});
