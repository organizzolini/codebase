import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventQueryGroup } from "./use-event-query-group";

import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { EventQueryValue } from "../../event-menu.types";

const { buildGroupSections } = renderHook(() => useEventQueryGroup()).result
  .current;

const { fields } = createQueryValue();
const MARS = "body-mars";
const SUN = "body-sun";

/** The grouping the menu writes when a choice is picked over another. */
function moveToEnd(
  grouping: LevelsGrouping,
  id: string,
  offered: EventQueryValue["fields"],
): LevelsGrouping | undefined {
  const onGroupingChange = vi.fn<(next: LevelsGrouping) => void>();
  const { attributes, timings } = buildGroupSections(
    QUERY_EVENT,
    createQueryValue({
      fields: offered,
      grouping,
      isDefaultGrouping: false,
      onGroupingChange,
    }),
  );

  [...attributes, ...timings].find((item) => item.id === id)?.onSelect();

  return onGroupingChange.mock.calls[0]?.[0];
}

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
      "Mars",
      "Simple Aspect",
      "Conjunct",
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

  it("enables every field and value, as a grouping holds explicit sets", () => {
    const { attributes } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(attributes.every((item) => item.disabled === false)).toBe(true);
  });

  it("ticks the field the default groups by, not its values", () => {
    const fields = createEventGroupFields([
      facet({
        id: "body",
        name: "Body",
        values: [facetValue({ count: 1, id: "body-mars", name: "Mars" })],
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

  it("appends a period as the innermost level", () => {
    const query = createQueryValue({
      grouping: { levels: ["body"] },
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "end-month",
    );

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith({
      levels: ["body", "end-month"],
    });
  });

  it("moves a period already grouped to the end", () => {
    const query = createQueryValue({
      grouping: { levels: ["month", "body"] },
      isDefaultGrouping: false,
    });
    const month = buildGroupSections(QUERY_EVENT, query).timings.find(
      (item) => item.id === "month",
    );

    expect(month?.checked).toBe(true);

    month?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith({
      levels: ["body", "month"],
    });
  });

  it("groups by one value of a field alone", () => {
    const query = createQueryValue({
      grouping: { levels: ["end-day"] },
      isDefaultGrouping: false,
    });
    const mars = buildGroupSections(QUERY_EVENT, query).attributes.find(
      (item) => item.label === "Mars",
    );

    mars?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith({
      filters: ["body/body-mars"],
      levels: ["end-day", "body"],
    });
  });

  it("groups by a whole field from its row", () => {
    const query = createQueryValue({
      grouping: { levels: ["end-day"] },
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).attributes.find(
      (item) => item.label === "Body",
    );

    body?.onSelect();

    expect(query.onGroupingChange).toHaveBeenCalledWith({
      levels: ["end-day", "body"],
    });
  });

  it("counts a field's values and gives no value a count", () => {
    const { attributes } = buildGroupSections(QUERY_EVENT, createQueryValue());

    expect(
      attributes.map((item) => [item.label, item.count?.total]),
    ).toStrictEqual([
      ["Body", 2],
      ["Mars", undefined],
      ["Simple Aspect", 1],
      ["Conjunct", undefined],
    ]);
  });

  it("counts how many of a field's values are grouped by, apart from the field's own pick", () => {
    const query = createQueryValue({
      grouping: { filters: ["body/body-sun"], levels: ["body"] },
      isDefaultGrouping: false,
    });
    const body = buildGroupSections(QUERY_EVENT, query).attributes.find(
      (item) => item.label === "Body",
    );

    expect(body?.count).toStrictEqual({ picked: 1, total: 2 });
    expect(body?.checked).toBe(false);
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
    expect(attributes.find((item) => item.label === "Mars")?.disabled).toBe(
      false,
    );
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

  describe("moveToEnd", () => {
    const mars = `body/${MARS}`;
    const sun = `body/${SUN}`;

    it.each([
      [
        "a value in place of its field",
        { levels: ["body", "month"] },
        MARS,
        { filters: [mars], levels: ["month", "body"] },
      ],
      [
        "a value with its field's other values",
        { filters: [sun], levels: ["body", "month"] },
        MARS,
        { filters: [sun, mars], levels: ["month", "body"] },
      ],
      [
        "a value picked already, once",
        { filters: [mars, sun], levels: ["body", "month"] },
        MARS,
        { filters: [sun, mars], levels: ["month", "body"] },
      ],
      [
        "a field in place of its values",
        { filters: [mars], levels: ["body", "month"] },
        "body",
        { levels: ["month", "body"] },
      ],
    ])("moves %s to the innermost level", (_, grouping, id, moved) => {
      expect(moveToEnd(grouping, id, fields)).toStrictEqual(moved);
    });

    it("keeps another field's headings, and adds a period", () => {
      const aspect = "simple-aspect/simple-aspect";

      expect(
        moveToEnd(
          { filters: [aspect, sun], levels: ["simple-aspect", "body"] },
          MARS,
          fields,
        ),
      ).toStrictEqual({
        filters: [aspect, sun, mars],
        levels: ["simple-aspect", "body"],
      });
      expect(
        moveToEnd({ filters: [sun], levels: ["body"] }, "end-month", fields),
      ).toStrictEqual({
        filters: [sun],
        levels: ["body", "end-month"],
      });
    });
  });
});
