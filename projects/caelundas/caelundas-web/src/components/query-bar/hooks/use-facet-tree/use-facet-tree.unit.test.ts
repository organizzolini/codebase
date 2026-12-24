import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../testing/calendar/calendar-facets";

import { useFacetTree } from "./use-facet-tree";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseFacetTreeProperties } from "./use-facet-tree.types";
import type { CascaderNode } from "@codebase/presentation";

function build(
  capability: UseFacetTreeProperties["capability"],
  facets: readonly FacetFieldsFragment[],
  selected?: readonly string[],
): CascaderNode[] {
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
function outline(nodes: readonly CascaderNode[]): unknown[] {
  return nodes.map((node) => [
    node.data === undefined ? node.value : `${node.value}*`,
    node.label,
    outline(node.children ?? []),
  ]);
}

/** The values of a level of an outline. */
function valuesOf(nodes: readonly CascaderNode[]): unknown[] {
  return nodes.map((node) => node.value);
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

    expect(rows.map((row) => row.label)).toStrictEqual([
      "Event",
      "Body",
      "Sign",
      "Aspect",
      "Planetary",
      "Date",
    ]);
    expect(event?.value).toBe("heading:Event");
    expect(event?.data).toStrictEqual({ folder: true });
    expect(valuesOf(body?.children ?? [])).toStrictEqual([
      "body",
      "body-type",
      "body-polarity",
    ]);
    expect(outline(body?.children?.[0]?.children ?? [])).toStrictEqual([
      ["section:tag:body:Luminaries*", "Luminaries", [["body_sun", "Sun", []]]],
      [
        "section:tag:body:Planets*",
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

      expect(rows.map((row) => row.label)).toStrictEqual([
        "Event",
        "Body",
        "Sign",
        "Aspect",
        "Planetary",
      ]);
      expect(outline(rows[1]?.children ?? [])).toStrictEqual([
        ["tag:body", "Body", []],
        ["tag:body-type", "Body Type", []],
        ["tag:body-polarity", "Body Polarity", []],
      ]);
    },
  );

  it("limits the fields to those the selected columns name", () => {
    const rows = build("sort", fixture, ["tag:body", "tag:direction"]);

    expect(rows.flatMap((row) => valuesOf(row.children ?? []))).toStrictEqual([
      "tag:body",
      "tag:direction",
    ]);
  });

  it("finds a value by its name, field, heading and section", () => {
    const [, body] = build("group", fixture);
    const planets = body?.children?.[0]?.children?.[1];
    const mars = planets?.children?.[2];

    expect(mars?.label).toBe("Mars");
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
    expect(mars?.description).toBe("War · 3 events");
    expect(moon?.description).toBe("1 event");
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
      ["tag:hidden", "Hidden", []],
      ["tag:body", "Body", []],
    ]);
  });

  it("lists a Date folder after the fields, holding During, Start and End", () => {
    const facets = [
      facet({ id: "temporality", name: "Temporality", section: "Time" }),
      ...DERIVED_FACETS,
    ];
    const [time, dates, ...rest] = build("group", facets);

    expect(rest).toStrictEqual([]);
    expect(time?.value).toBe("heading:Time");
    expect(valuesOf(time?.children ?? [])).toStrictEqual(["temporality"]);
    expect(dates?.label).toBe("Date");
    expect(dates?.value).toBe("date");
    expect(dates?.children?.map((row) => row.label)).toStrictEqual([
      "During",
      "Start",
      "End",
    ]);
  });

  it("describes the Date folder and each of its edges apart", () => {
    const [dates] = build("group", DERIVED_FACETS);
    const [during, start, end] = dates?.children ?? [];

    expect({
      date: dates?.description,
      during: during?.description,
      end: end?.description,
      start: start?.description,
    }).toStrictEqual({
      date: "Periods an event covers, starts in or ends in.",
      during: "Periods an event covers.",
      end: "Periods of when an event ends.",
      start: "Periods of when an event starts.",
    });
  });

  it("lists the Year, Month, Week and Day periods under During", () => {
    const [dates] = build("group", DERIVED_FACETS);
    const during = dates?.children?.[0];

    expect(during?.value).toBe("edge:during");
    expect(during?.children?.map((row) => row.label)).toStrictEqual([
      "Year",
      "Month",
      "Week",
      "Day",
    ]);
    expect(during?.children?.map((row) => row.value)).toStrictEqual([
      "during-year",
      "during-month",
      "during-week",
      "during-day",
    ]);
  });

  it("lists the edges and their periods in picker order, whatever order the facets arrive in", () => {
    const [dates] = build("group", DERIVED_FACETS.toReversed());
    const [, start] = dates?.children ?? [];

    expect(dates?.children?.map((row) => row.label)).toStrictEqual([
      "During",
      "Start",
      "End",
    ]);
    expect(start?.children?.map((row) => row.label)).toStrictEqual([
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

    expect(listed.map((row) => row.label)).toStrictEqual(["Body"]);
  });

  it("lists nothing when the API offers no field", () => {
    expect(build("group", [])).toStrictEqual([]);
  });

  it("lists the Date folder alone without tag fields", () => {
    const rows = build("group", DERIVED_FACETS);

    expect(rows.map((row) => row.label)).toStrictEqual(["Date"]);
  });

  it("leaves a derived field the page has no period for out of the Group tree", () => {
    const rows = build("group", [...fixture, ...DERIVED_FACETS]);

    expect(JSON.stringify(outline(rows))).not.toContain("duration");
  });

  describe("for a layout", () => {
    const withLayout = (layout: LayoutName): CascaderNode[] =>
      renderHook(() =>
        useFacetTree({ capability: "group", facets: DERIVED_FACETS, layout }),
      ).result.current.items;

    it("lists every date group in the table", () => {
      const [dates] = withLayout("table");

      expect(dates?.children?.map((row) => row.children?.length)).toStrictEqual(
        [4, 6, 6],
      );
    });

    it("lists only the weekday and hour of Start and End in the timeline, and no During", () => {
      const [dates] = withLayout("timeline");

      expect(
        dates?.children?.map((row) => [
          row.label,
          row.children?.map((period) => period.value),
        ]),
      ).toStrictEqual([
        ["Start", ["weekday", "hour"]],
        ["End", ["end-weekday", "end-hour"]],
      ]);
    });

    it.each(["month", "week", "day"] as const)(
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
          layout: "month",
        }),
      ).result.current.items;

      expect(rows.map((row) => row.label)).toStrictEqual(["Body"]);
    });
  });
});
