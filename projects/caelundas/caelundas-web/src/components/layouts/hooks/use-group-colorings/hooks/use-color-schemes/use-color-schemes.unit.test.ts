import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../testing/calendar/calendar-facets";
import {
  createEventGroupFields,
  getDefaultGrouping,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { COLOR_PALETTE } from "../../calendar-color-schemes.constants";
import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useColorSchemes } from "./use-color-schemes";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { createColorScheme } = renderHook(() => useColorSchemes()).result
  .current;
let FIELDS: ReturnType<typeof createEventGroupFields> = [];

function event(
  tagIds: readonly string[],
  start = "2026-03-01T00:00:00Z",
  color: null | string = null,
): CalendarEventRecord {
  const instant = new Date(start);

  return {
    color,
    durationMinutes: 0,
    end: instant,
    id: "event",
    name: "Event",
    note: "",
    start: instant,
    tags: tagIds.map((id, depth) => ({
      depth,
      id,
      name: id,
      names: [id],
      path: id,
    })),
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
    const scheme = createColorScheme([], FIELDS);

    expect(scheme.legend).toHaveLength(EVENT_COLOR_RULES.length);
    expect(scheme.legend[0]).toStrictEqual({
      color: EVENT_COLOR_RULES[0]?.color,
      depth: 0,
      key: EVENT_COLOR_RULES[0]?.path,
      label: EVENT_COLOR_RULES[0]?.label,
    });
  });

  it("falls back to the event kind for a field the data lacks", () => {
    expect(
      createColorScheme([{ field: "tag:tag-missing" }], FIELDS).legend,
    ).toHaveLength(EVENT_COLOR_RULES.length);
  });

  it("gives each tag at a depth beneath a root a palette color of its own, in the tree's order", () => {
    const scheme = createColorScheme([{ depth: 1, field: "tag:body" }], FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual([
      "Mars",
      "Mercury",
      "Saturn",
      "Sun",
      "Venus",
    ]);
    expect(scheme.legend.map((entry) => entry.color)).toStrictEqual(
      COLOR_PALETTE.slice(0, 5),
    );
  });

  it("colors an event by its tag", () => {
    const scheme = createColorScheme([{ depth: 1, field: "tag:body" }], FIELDS);

    expect(scheme.colorOf(event(["body", "body_planet_venus"]))).toBe(
      COLOR_PALETTE[4],
    );
  });

  it("colors by tag root under the default grouping, the tags beneath each root in shades of it", () => {
    const scheme = createColorScheme(getDefaultGrouping(FIELDS), FIELDS);

    expect(scheme.legend.filter((entry) => entry.depth === 0)).toHaveLength(
      FIELDS.filter((field) => field.id.startsWith("tag:")).length,
    );
    expect(scheme.legend[0]).toMatchObject({
      color: COLOR_PALETTE[0],
      depth: 0,
    });
    expect(scheme.legend[1]).toMatchObject({ depth: 1, label: "Simple" });
    expect(scheme.colorOf(event(["body_planet_venus"]))).toBe(
      scheme.legend.find((entry) => entry.label === "Venus")?.color,
    );
    expect(scheme.colorOf(event(["body"]))).toBe(
      scheme.legend.find((entry) => entry.label === "Body")?.color,
    );
  });

  it("colors an event by the first root it has a tag of, and none by none", () => {
    const scheme = createColorScheme(getDefaultGrouping(FIELDS), FIELDS);

    expect(scheme.colorOf(event(["body_planet_venus", "aspect_simple"]))).toBe(
      scheme.legend.find((entry) => entry.label === "Simple")?.color,
    );
    expect(scheme.colorOf(event(["missing"]))).toBeNull();
  });

  it("nests colors: tags beneath a group's tag take colors near it, indented in the legend", () => {
    const scheme = createColorScheme(
      [{ depth: 1, field: "tag:aspect" }],
      FIELDS,
    );
    const colorOfTag = (label: string): string | undefined =>
      scheme.legend.find((entry) => entry.label === label)?.color;

    expect(
      scheme.legend.map((entry) => [entry.label, entry.depth]),
    ).toStrictEqual([
      ["Simple", 0],
      ["Major", 1],
      ["Conjunct", 2],
      ["Square", 2],
    ]);
    expect(colorOfTag("Simple")).toBe(COLOR_PALETTE[0]);
    expect(colorOfTag("Major")).toMatch(/^oklch\(/);
    expect(colorOfTag("Conjunct")).not.toBe(colorOfTag("Square"));
  });

  it("takes the color of an event's deepest colored tag, falling outward to its ancestors", () => {
    const scheme = createColorScheme(
      [{ depth: 1, field: "tag:aspect" }],
      FIELDS,
    );
    const colorOfTag = (label: string): string | undefined =>
      scheme.legend.find((entry) => entry.label === label)?.color;

    expect(
      scheme.colorOf(
        event([
          "aspect",
          "aspect_simple",
          "aspect_simple_major",
          "aspect_harmonic_harmonic-1_conjunct",
        ]),
      ),
    ).toBe(colorOfTag("Conjunct"));
    expect(
      scheme.colorOf(event(["aspect", "aspect_simple", "aspect_simple_major"])),
    ).toBe(colorOfTag("Major"));
    expect(scheme.colorOf(event(["aspect", "aspect_simple"]))).toBe(
      COLOR_PALETTE[0],
    );
  });

  it("keeps an event's kind color when it has no tag in the field colored by, and ignores any color it carries", () => {
    const scheme = createColorScheme([{ depth: 1, field: "tag:body" }], FIELDS);
    const ingress = {
      ...event(["other"]),
      tags: [
        {
          depth: 2,
          id: "transit",
          name: "Full",
          names: ["Sign", "Transit", "Full"],
          path: "sign_transit_full",
        },
      ],
    };

    expect(scheme.colorOf(ingress)).toBe("#10b981");
    expect(
      scheme.colorOf(event([], "2026-03-01T00:00:00Z", "#123456")),
    ).toBeNull();
    expect(scheme.colorOf(event(["other"]))).toBeNull();
  });

  it("colors only the tags picked, when some are", () => {
    const scheme = createColorScheme(
      [{ field: "tag:body", tags: ["body_planet_venus"] }],
      FIELDS,
    );

    expect(scheme.legend.map((entry) => entry.label)).toStrictEqual(["Venus"]);
    expect(scheme.legend[0]?.color).toBe(COLOR_PALETTE[0]);
  });

  it("falls to a later level's field for an event the first level has no tag for", () => {
    const scheme = createColorScheme(
      [
        { depth: 1, field: "tag:aspect" },
        { depth: 1, field: "tag:body" },
      ],
      FIELDS,
    );

    expect(scheme.colorOf(event(["body_planet_venus"]))).toBe(
      COLOR_PALETTE[1 + 4],
    );
    expect(scheme.colorOf(event(["aspect_simple"]))).toBe(COLOR_PALETTE[0]);
  });

  it("lists the weekdays and the hours ahead, a color each", () => {
    const weekday = createColorScheme([{ field: "weekday" }], FIELDS);
    const hour = createColorScheme([{ field: "hour" }], FIELDS);

    expect(weekday.legend.map((entry) => entry.label)).toContain("Wednesday");
    // 2026-03-04 is a Wednesday (weekday 3).
    expect(weekday.colorOf(event([], "2026-03-04T00:00:00Z"))).toBe(
      weekday.legend[3]?.color,
    );
    expect(hour.legend).toHaveLength(24);
  });

  it("colors a period by its own text, the same each time, with no legend", () => {
    const scheme = createColorScheme([{ field: "month" }], FIELDS);

    expect(scheme.legend).toStrictEqual([]);
    expect(scheme.colorOf(event([], "2026-03-01T00:00:00Z"))).toBe(
      scheme.colorOf(event([], "2026-03-15T00:00:00Z")),
    );
    expect(COLOR_PALETTE).toContain(
      scheme.colorOf(event([], "2026-03-01T00:00:00Z")),
    );
  });

  it("falls back to a derived second level when the first tag level does not match", () => {
    const scheme = createColorScheme(
      [{ depth: 1, field: "tag:body" }, { field: "weekday" }],
      FIELDS,
    );
    // 2026-03-04 is a Wednesday (weekday 3).
    const sample = event([], "2026-03-04T00:00:00Z");

    expect(scheme.colorOf(event(["body_planet_venus"]))).toBe(COLOR_PALETTE[4]);
    expect(scheme.colorOf(sample)).toBe(
      createColorScheme([{ field: "weekday" }], FIELDS).legend[3]?.color,
    );
  });

  it("colors the first level of a tag root when no depth is given", () => {
    const scheme = createColorScheme([{ field: "tag:body" }], FIELDS);

    expect(scheme.legend.map((entry) => entry.label)).toContain("Mars");
  });
});
