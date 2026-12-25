import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../testing/calendar/calendar-facets";

import { useFacetTree } from "./use-facet-tree";

import type { FacetFieldsFragment } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseFacetTreeProperties } from "./use-facet-tree.types";
import type { QueryCatalogOption } from "@codebase/presentation";

function build(
  capability: UseFacetTreeProperties["capability"],
  facets: readonly FacetFieldsFragment[],
  selected?: readonly string[],
): QueryCatalogOption[] {
  return renderHook(() =>
    useFacetTree({
      capability,
      facets,
      isLimited: selected !== undefined,
      selected,
    }),
  ).result.current.items;
}

/** A tree as `[value, label, children]` rows, folders marked with a `*`. */
function outline(nodes: readonly QueryCatalogOption[]): unknown[] {
  return nodes.map((node) => [
    node.folder ? `${node.slug}*` : node.slug,
    node.name,
    outline(node.children ?? []),
  ]);
}

/** The values of a level of an outline. */
function valuesOf(nodes: readonly QueryCatalogOption[]): unknown[] {
  return nodes.map((node) => node.slug);
}

describe(useFacetTree, () => {
  let fixture: FacetFieldsFragment[] = [];

  beforeAll(async () => {
    fixture = await findFixtureFacets();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useFacetTree({ capability: "group", facets: [] }),
    );

    expect(result.current).toStrictEqual({ fields: [], items: [] });
  });

  it("lists headings, then fields, then values by section for Group", () => {
    const rows = build("group", fixture);
    const [event, body] = rows;

    expect(rows.map((row) => row.name)).toStrictEqual([
      "Event",
      "Body",
      "Sign",
      "Aspect",
      "Planetary",
      "Date",
    ]);
    expect(event?.slug).toBe("heading:Event");
    expect(event?.folder).toBe(true);
    expect(valuesOf(body?.children ?? [])).toStrictEqual([
      "body",
      "body-type",
      "body-polarity",
    ]);
    expect(outline(body?.children?.[0]?.children ?? [])).toStrictEqual([
      ["section:body:Luminaries*", "Luminaries", [["body_sun", "Sun", []]]],
      [
        "section:body:Planets*",
        "Planets",
        [
          ["body_mercury", "Mercury", []],
          ["body_venus", "Venus", []],
          ["body_mars", "Mars", []],
          ["body_saturn", "Saturn", []],
        ],
      ],
    ]);
    expect(outline(body?.children?.[1]?.children ?? [])).toStrictEqual([
      ["body-type_luminary", "Luminary", []],
      ["body-type_planet", "Planet", []],
    ]);
  });

  it.each(["sort", "select"] as const)(
    "lists only the fields under their headings for %s, with no values or periods",
    (capability) => {
      const rows = build(capability, fixture);

      expect(rows.map((row) => row.name)).toStrictEqual([
        "Event",
        "Body",
        "Sign",
        "Aspect",
        "Planetary",
      ]);
      expect(outline(rows[1]?.children ?? [])).toStrictEqual([
        ["body", "Body", []],
        ["body-type", "Body Type", []],
        ["body-polarity", "Body Polarity", []],
      ]);
    },
  );

  it("limits the fields to those the selected columns name", () => {
    const rows = build("sort", fixture, ["body", "direction"]);

    expect(rows.flatMap((row) => valuesOf(row.children ?? []))).toStrictEqual([
      "body",
      "direction",
    ]);
  });

  it("finds a value by its name, field, heading and section", () => {
    const [, body] = build("group", fixture);
    const planets = body?.children?.[0]?.children?.[1];
    const mars = planets?.children?.[2];

    expect(mars?.name).toBe("Mars");
    expect(mars?.keywords).toStrictEqual([
      "Mars",
      "Body / Mars",
      "Body Mars",
      "Body",
      "Planets",
    ]);
    expect(body?.children?.[0]?.keywords).toStrictEqual(["Body", "Body"]);
  });

  it("describes a value by its note and event count, and draws its icon", () => {
    const [bodies] = build("group", [
      facet({
        id: "body",
        name: "Body",
        values: [
          facetValue({ count: 3, id: "body_mars", name: "Mars", note: "War" }),
          facetValue({ count: 1, id: "body_moon", name: "Moon" }),
        ],
      }),
    ]);
    const [mars, moon] = bodies?.children ?? [];

    expect(mars?.icon).toBeDefined();
    expect(mars?.note).toBe("War · 3 events");
    expect(moon?.note).toBe("1 event");
  });

  it("leaves out a value the Group menu does not offer", () => {
    const [bodies] = build("group", [
      facet({
        id: "body",
        name: "Body",
        values: [
          facetValue({
            count: 1,
            id: "body_mars",
            isGroupable: false,
            name: "Mars",
          }),
          facetValue({ count: 1, id: "body_moon", name: "Moon" }),
        ],
      }),
    ]);

    expect(valuesOf(bodies?.children ?? [])).toStrictEqual(["body_moon"]);
  });

  it("keeps a field its flag hides as a folder while a value is offered, and drops it with none", () => {
    const facets = [
      facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
      facet({
        id: "body",
        isGroupable: false,
        name: "Body",
        values: [facetValue({ count: 1, id: "body_mars", name: "Mars" })],
      }),
    ];

    expect(outline(build("group", facets))).toStrictEqual([
      ["body*", "Body", [["body_mars", "Mars", []]]],
    ]);
    expect(outline(build("sort", facets))).toStrictEqual([
      ["hidden", "Hidden", []],
      ["body", "Body", []],
    ]);
  });

  it("lists a Date folder after the fields, holding Start and End", () => {
    const facets = [
      facet({ id: "temporality", name: "Temporality", section: "Time" }),
      ...DERIVED_FACETS,
    ];
    const [time, dates, ...rest] = build("group", facets);

    expect(rest).toStrictEqual([]);
    expect(time?.slug).toBe("heading:Time");
    expect(valuesOf(time?.children ?? [])).toStrictEqual(["temporality"]);
    expect(dates?.name).toBe("Date");
    expect(dates?.slug).toBe("date");
    expect(dates?.children?.map((row) => row.name)).toStrictEqual([
      "Start",
      "End",
    ]);
  });

  it("describes the Date folder and each of its edges apart", () => {
    const [dates] = build("group", DERIVED_FACETS);
    const [start, end] = dates?.children ?? [];

    expect({
      date: dates?.note,
      end: end?.note,
      start: start?.note,
    }).toStrictEqual({
      date: "Periods an event starts in or ends in.",
      end: "Periods of when an event ends.",
      start: "Periods of when an event starts.",
    });
  });

  it("lists the periods of an edge from Century to Hour", () => {
    const [dates] = build("group", DERIVED_FACETS);
    const end = dates?.children?.[1];

    expect(end?.slug).toBe("edge:end");
    expect(end?.children?.map((row) => row.slug)).toStrictEqual([
      "end_century",
      "end_decade",
      "end_year",
      "end_month",
      "end_week",
      "end_day",
      "end_weekday",
      "end_hour",
    ]);
  });

  it("lists the edges and their periods in picker order, whatever order the facets arrive in", () => {
    const [dates] = build("group", DERIVED_FACETS.toReversed());
    const [start] = dates?.children ?? [];

    expect(dates?.children?.map((row) => row.name)).toStrictEqual([
      "Start",
      "End",
    ]);
    expect(start?.children?.map((row) => row.name)).toStrictEqual([
      "Century",
      "Decade",
      "Year",
      "Month",
      "Week",
      "Day",
      "Weekday",
      "Hour",
    ]);
  });

  it("shows no Date folder when the facets hold no date field", () => {
    const listed = build("group", [facet({ id: "body", name: "Body" })]);

    expect(listed.map((row) => row.name)).toStrictEqual(["Body"]);
  });

  it("lists nothing when the API offers no field", () => {
    expect(build("group", [])).toStrictEqual([]);
  });

  it("lists the Date folder alone without tag fields", () => {
    const rows = build("group", DERIVED_FACETS);

    expect(rows.map((row) => row.name)).toStrictEqual(["Date"]);
  });

  it("leaves a derived field the page has no period for out of the Group tree", () => {
    const rows = build("group", [
      ...DERIVED_FACETS,
      facet({ id: "fortnight", isDerived: true, name: "Fortnight" }),
    ]);

    expect(JSON.stringify(outline(rows))).not.toContain("fortnight");
  });

  describe("for a layout", () => {
    const withLayout = (layout: LayoutName): QueryCatalogOption[] =>
      renderHook(() =>
        useFacetTree({ capability: "group", facets: DERIVED_FACETS, layout }),
      ).result.current.items;

    it("lists every date group in the table", () => {
      const [dates] = withLayout("table");

      expect(dates?.children?.map((row) => row.children?.length)).toStrictEqual(
        [8, 8],
      );
    });

    it("lists only the weekday and hour of Start and End in the timeline", () => {
      const [dates] = withLayout("timeline");

      expect(
        dates?.children?.map((row) => [
          row.name,
          row.children?.map((period) => period.slug),
        ]),
      ).toStrictEqual([
        ["Start", ["weekday", "hour"]],
        ["End", ["end_weekday", "end_hour"]],
      ]);
    });

    it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
      "lists no Date folder in %s",
      (layout) => {
        expect(withLayout(layout)).toStrictEqual([]);
      },
    );

    it("keeps the fields where the Date folder is left out", () => {
      const rows = renderHook(() =>
        useFacetTree({
          capability: "group",
          facets: [facet({ id: "body", name: "Body" }), ...DERIVED_FACETS],
          layout: "calendar-month",
        }),
      ).result.current.items;

      expect(rows.map((row) => row.name)).toStrictEqual(["Body"]);
    });
  });
});
