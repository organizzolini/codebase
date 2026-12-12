import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../../../testing/calendar/calendar-event-query";

import { useEventQueryGroup } from "./use-event-query-group";

const { buildGroupSections } = renderHook(() => useEventQueryGroup()).result
  .current;

describe(useEventQueryGroup, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryGroup());

    expect(result.current).toStrictEqual({
      buildGroupSections: expect.any(Function),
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
    expect(timings).toHaveLength(12);
    expect(timings[0]).toMatchObject({
      detail: "2026",
      label: "Start · Year",
    });
    expect(timings[11]).toMatchObject({ detail: "3 PM", label: "End · Hour" });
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

  it("counts the tags beneath every parent row and gives no leaf one", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(
      tags.filter((item) => item.count !== undefined).map((item) => item.label),
    ).toStrictEqual(["Body", "Aspect", "Simple", "Major"]);
  });

  it("counts how many tags beneath a parent are grouped by, apart from the parent's own pick", () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:root-body", tags: ["tag-sun"] }],
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Body",
    );

    expect(body?.count).toStrictEqual({ picked: 1, total: 2 });
    expect(body?.checked).toBe(false);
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
