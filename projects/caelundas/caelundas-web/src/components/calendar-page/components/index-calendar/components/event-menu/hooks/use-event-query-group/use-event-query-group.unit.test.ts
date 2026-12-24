import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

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

  it("lists the event's tags and the periods it covers, then of its start and end", () => {
    const { tags, timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue(),
    );

    expect(tags.map((item) => item.label)).toStrictEqual([
      "Body",
      "Mars",
      "Simple Aspect",
      "Conjunct",
    ]);
    expect(timings).toHaveLength(16);
    expect(timings[0]).toMatchObject({
      detail: "2026",
      label: "During · Year",
    });
    expect(timings[4]).toMatchObject({
      detail: "2026",
      label: "Start · Year",
    });
    expect(timings[15]).toMatchObject({ detail: "3 PM", label: "End · Hour" });
  });

  it("details a During group with the first and the last period the event covers", () => {
    const { timings } = buildGroupSections(QUERY_EVENT, createQueryValue());

    // Wednesday 4 PM to Friday 4 PM in New York: three days, from the first to the last.
    expect(timings.find((item) => item.id === "during-day")).toMatchObject({
      detail: "Mar 4, 2026 – Mar 6, 2026",
      label: "During · Day",
    });
  });

  it("details a During group with its one period when the event stays in it", () => {
    const { timings } = buildGroupSections(
      { ...QUERY_EVENT, end: new Date("2026-03-04T23:00:00.000Z") },
      createQueryValue(),
    );

    expect(timings.find((item) => item.id === "during-day")).toMatchObject({
      detail: "Mar 4, 2026",
    });
  });

  it("counts the day an event ends on, midnight included, in a During group", () => {
    const { timings } = buildGroupSections(
      { ...QUERY_EVENT, end: new Date("2026-03-07T05:00:00.000Z") },
      createQueryValue(),
    );

    // Saturday 00:00 in New York: the event ends on Saturday, so it covers Wednesday to Saturday.
    expect(timings.find((item) => item.id === "during-day")).toMatchObject({
      detail: "Mar 4, 2026 – Mar 7, 2026",
    });
  });

  it("details a During month group with the two months an event covers", () => {
    const { timings } = buildGroupSections(
      {
        ...QUERY_EVENT,
        end: new Date("2026-02-02T22:00:00.000Z"),
        start: new Date("2026-01-30T22:00:00.000Z"),
      },
      createQueryValue(),
    );

    expect(timings.find((item) => item.id === "during-month")).toMatchObject({
      detail: "January 2026 – February 2026",
    });
  });

  it("enables every field and value, as a grouping holds explicit sets", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(tags.every((item) => item.disabled === false)).toBe(true);
  });

  it("ticks the field the default groups by, not its values", () => {
    const fields = createEventGroupFields([
      facet({
        id: "body",
        name: "Body",
        values: [facetValue({ count: 1, id: "body_mars", name: "Mars" })],
      }),
    ]);
    const { tags } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue({ fields }),
    );

    expect(
      tags.filter((item) => item.checked).map((item) => item.id),
    ).toStrictEqual(["body"]);
  });

  it("appends a period as the innermost level", () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:body" }],
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "end-month",
    );

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:body" },
      { field: "end-month" },
    ]);
  });

  it("moves a period already grouped to the end", () => {
    const query = createQueryValue({
      grouping: [{ field: "month" }, { field: "tag:body" }],
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "month",
    );

    expect(month?.checked).toBe(true);

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:body" },
      { field: "month" },
    ]);
  });

  it("groups by one value of a field alone", () => {
    const query = createQueryValue({
      grouping: [{ field: "end-day" }],
      isDefaultGrouping: false,
    });
    const mars = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Mars",
    );

    mars?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "end-day" },
      { field: "tag:body", tags: ["body_mars"] },
    ]);
  });

  it("groups by a whole field from its row", () => {
    const query = createQueryValue({
      grouping: [{ field: "end-day" }],
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).tags.find(
      (item) => item.label === "Body",
    );

    body?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "end-day" },
      { field: "tag:body" },
    ]);
  });

  it("counts a field's values and gives no value a count", () => {
    const { tags } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(tags.map((item) => [item.label, item.count?.total])).toStrictEqual([
      ["Body", 2],
      ["Mars", undefined],
      ["Simple Aspect", 1],
      ["Conjunct", undefined],
    ]);
  });

  it("counts how many of a field's values are grouped by, apart from the field's own pick", () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:body", tags: ["body_sun"] }],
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

  it("lists no period in a month, as its days divide the events already", () => {
    const { timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue({ layout: "month" }),
    );

    expect(timings).toStrictEqual([]);
  });

  it("lists only the weekday and hour of Start and End in the timeline", () => {
    const { timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue({ layout: "timeline" }),
    );

    expect(timings.map((item) => item.id)).toStrictEqual([
      "weekday",
      "hour",
      "end-weekday",
      "end-hour",
    ]);
  });
});
