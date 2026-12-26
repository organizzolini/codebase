import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../testing/calendar/calendar-facets";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { defaultGroup } from "../../../../../query-bar/query-string.utilities";
import { COLOR_PALETTE } from "../../calendar-color-schemes.constants";
import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useColorSchemes } from "./use-color-schemes";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { createColorScheme } = renderHook(() => useColorSchemes()).result
  .current;
let FIELDS: ReturnType<typeof createEventGroupFields> = [];

function event(
  attributeIds: readonly string[],
  start = "2026-03-01T00:00:00Z",
  color: null | string = null,
): CalendarEventRecord {
  const instant = new Date(start);

  return {
    attributes: attributeIds.map((id) => ({
      depth: 1,
      id,
      name: id,
      names: [id],
      path: id,
    })),
    color,
    durationMinutes: 0,
    end: instant,
    id: "event",
    name: "Event",
    note: "",
    start: instant,
    timezone: "UTC",
  };
}

describe(useColorSchemes, () => {
  beforeAll(async () => {
    FIELDS = createEventGroupFields(await findFixtureFacets());
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useColorSchemes());
    const first = result.current;

    rerender();

    expect(result.current.createColorScheme).toBe(first.createColorScheme);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useColorSchemes());

    expect(result.current).toStrictEqual({
      createColorScheme: expect.any(Function),
    });
  });

  it("colors by event kind, kind by kind, with no grouping", () => {
    const scheme = createColorScheme({ levels: [] }, FIELDS);

    expect(scheme.legend).toHaveLength(EVENT_COLOR_RULES.length);
    expect(scheme.legend[0]).toStrictEqual({
      color: EVENT_COLOR_RULES[0]?.color,
      key: EVENT_COLOR_RULES[0]?.path,
      label: EVENT_COLOR_RULES[0]?.label,
    });
  });

  it("falls back to the event kind for a field the data lacks", () => {
    expect(
      createColorScheme({ levels: ["attribute-missing"] }, FIELDS).legend,
    ).toHaveLength(EVENT_COLOR_RULES.length);
  });

  it("gives each value of the grouped field its own palette color, in rank order", () => {
    const scheme = createColorScheme({ levels: ["body"] }, FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual([
      "Sun",
      "Mercury",
      "Venus",
      "Mars",
      "Saturn",
    ]);
    expect(scheme.legend.map((entry) => entry.color)).toStrictEqual(
      COLOR_PALETTE.slice(0, 5),
    );
  });

  it.each([
    ["sign", ["Aries", "Cancer"]],
    ["element", ["Fire", "Water"]],
  ])("colors %s in its zodiac or element order", (field, labels) => {
    const scheme = createColorScheme({ levels: [field] }, FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual(labels);
    expect(scheme.legend.map((entry) => entry.color)).toStrictEqual(
      COLOR_PALETTE.slice(0, labels.length),
    );
  });

  it("colors an event by its value, the first it lists when it has two", () => {
    const scheme = createColorScheme({ levels: ["body"] }, FIELDS);

    expect(scheme.colorOf(event(["body-type-planet", "body-venus"]))).toBe(
      COLOR_PALETTE[2],
    );
    expect(scheme.colorOf(event(["body-mars", "body-venus"]))).toBe(
      COLOR_PALETTE[3],
    );
  });

  it("gives a field among a level's others one color, all its values sharing it", () => {
    const scheme = createColorScheme(
      { filters: ["body/body", "body/sign-aries"], levels: ["body"] },
      FIELDS,
    );

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual([
      "Body",
      "Aries",
    ]);
    expect(scheme.colorOf(event(["body-mars"]))).toBe(COLOR_PALETTE[0]);
    expect(scheme.colorOf(event(["body-venus"]))).toBe(COLOR_PALETTE[0]);
    expect(scheme.colorOf(event(["sign-aries"]))).toBe(COLOR_PALETTE[1]);
  });

  it("colors by Event Subtype under the default grouping", () => {
    const scheme = createColorScheme(defaultGroup(FIELDS), FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual([
      "Sign Transit",
      "Simple Aspect",
      "Direction",
    ]);
    expect(scheme.colorOf(event(["event-subtype-direction"]))).toBe(
      COLOR_PALETTE[2],
    );
    expect(scheme.colorOf(event(["missing"]))).toBeNull();
  });

  it("keeps an event's kind color when it has no value in the field colored by, and ignores any color it carries", () => {
    const scheme = createColorScheme({ levels: ["body"] }, FIELDS);

    expect(scheme.colorOf(event(["event-subtype-sign-transit"]))).toBe(
      "#10b981",
    );
    expect(
      scheme.colorOf(event([], "2026-03-01T00:00:00Z", "#123456")),
    ).toBeNull();
    expect(scheme.colorOf(event(["other"]))).toBeNull();
  });

  it("colors only the values picked, when some are", () => {
    const scheme = createColorScheme({ levels: ["body-venus"] }, FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual(["Venus"]);
    expect(scheme.legend[0]?.color).toBe(COLOR_PALETTE[0]);
  });

  it("falls to a later level's field, on the colors after the first level's, for an event the first has no value for", () => {
    const scheme = createColorScheme(
      { levels: ["simple-aspect", "body"] },
      FIELDS,
    );

    expect(scheme.colorOf(event(["body-venus"]))).toBe(COLOR_PALETTE[2 + 2]);
    expect(scheme.colorOf(event(["simple-aspect-conjunct"]))).toBe(
      COLOR_PALETTE[0],
    );
    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual([
      "Conjunct",
      "Square",
    ]);
  });

  it("lists the weekdays and the hours ahead, a color each", () => {
    const weekday = createColorScheme({ levels: ["weekday"] }, FIELDS);
    const hour = createColorScheme({ levels: ["hour"] }, FIELDS);

    expect(weekday.legend.map((entry) => entry.label)).toContain("Wednesday");
    // 2026-03-04 is a Wednesday (weekday 3).
    expect(weekday.colorOf(event([], "2026-03-04T00:00:00Z"))).toBe(
      weekday.legend[3]?.color,
    );
    expect(hour.legend).toHaveLength(24);
  });

  it("colors a period by its own text, the same each time, with no legend", () => {
    const scheme = createColorScheme({ levels: ["month"] }, FIELDS);

    expect(scheme.legend).toStrictEqual([]);
    expect(scheme.colorOf(event([], "2026-03-01T00:00:00Z"))).toBe(
      scheme.colorOf(event([], "2026-03-15T00:00:00Z")),
    );
    expect(COLOR_PALETTE).toContain(
      scheme.colorOf(event([], "2026-03-01T00:00:00Z")),
    );
  });

  it("falls back to a derived second level when the first attribute level does not match", () => {
    const scheme = createColorScheme({ levels: ["body", "weekday"] }, FIELDS);
    // 2026-03-04 is a Wednesday (weekday 3).
    const sample = event([], "2026-03-04T00:00:00Z");

    expect(scheme.colorOf(event(["body-venus"]))).toBe(COLOR_PALETTE[2]);
    expect(scheme.colorOf(sample)).toBe(
      createColorScheme({ levels: ["weekday"] }, FIELDS).legend[3]?.color,
    );
  });
});
