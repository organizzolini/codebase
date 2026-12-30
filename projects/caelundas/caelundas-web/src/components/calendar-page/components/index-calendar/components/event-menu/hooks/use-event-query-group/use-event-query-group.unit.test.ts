import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  lastWritten,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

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

  it("lists the event's attributes, then the periods of its start and end", () => {
    const { attributes, timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue(),
    );

    expect(attributes.map((item) => item.label)).toStrictEqual([
      "Body",
      "Simple Aspect",
    ]);
    expect(timings).toHaveLength(16);
    expect(timings[0]).toMatchObject({
      detail: "2000s",
      label: "Start · Century",
    });
    expect(timings[1]).toMatchObject({
      detail: "2020s",
      label: "Start · Decade",
    });
    expect(timings[2]).toMatchObject({
      detail: "2026",
      label: "Start · Year",
    });
    expect(timings[15]).toMatchObject({ detail: "3 PM", label: "End · Hour" });
  });

  it("enables every field", () => {
    const { attributes } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(attributes.every((item) => item.disabled === false)).toBe(true);
  });

  it("ticks the field the default groups by", () => {
    const fields = createEventGroupFields([
      valuedAttribute({
        id: "body",
        name: "Body",
        values: [attributeValue({ count: 1, id: "body-mars", name: "Mars" })],
      }),
    ]);
    const { attributes } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue({ fields }),
    );

    expect(
      attributes.filter((item) => item.checked).map((item) => item.id),
    ).toStrictEqual(["body"]);
  });

  it("appends a period as the innermost facet", () => {
    const query = createQueryValue({
      grouping: { facets: ["body"] },
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "end-month",
    );

    month?.onSelect();

    expect(
      lastWritten(query.onGroupingChange, { facets: ["body"] }),
    ).toStrictEqual([
      "end-month",
      {
        facets: ["body", "end-month"],
      },
    ]);
  });

  it("moves a period already grouped to the end", () => {
    const query = createQueryValue({
      grouping: { facets: ["month", "body"] },
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "month",
    );

    expect(month?.checked).toBe(true);

    month?.onSelect();

    expect(
      lastWritten(query.onGroupingChange, { facets: ["month", "body"] }),
    ).toStrictEqual([
      "month",
      {
        facets: ["body", "month"],
      },
    ]);
  });

  it("groups by a whole field from its row", () => {
    const query = createQueryValue({
      grouping: { facets: ["end-day"] },
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).attributes.find(
      (item) => item.label === "Body",
    );

    body?.onSelect();

    expect(
      lastWritten(query.onGroupingChange, { facets: ["end-day"] }),
    ).toStrictEqual([
      "body",
      {
        facets: ["end-day", "body"],
      },
    ]);
  });

  it("grays an attribute the Group menu does not offer", () => {
    const query = createQueryValue();
    const [body] = query.fields;

    if (body !== undefined) {
      body.menus = { ...body.menus, isGroupable: false };
    }

    const attributes = buildGroupSections(QUERY_EVENT, query).attributes;

    expect(attributes.find((item) => item.label === "Body")?.disabled).toBe(
      true,
    );
    expect(
      attributes.find((item) => item.label === "Simple Aspect")?.disabled,
    ).toBe(false);
  });

  it("lists no period in a month, as its days divide the events already", () => {
    const { timings } = buildGroupSections(
      QUERY_EVENT,
      createQueryValue({ layout: "calendar-month" }),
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
