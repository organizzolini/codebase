import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../testing/calendar/calendar-facets";
import { ALL_TAGS_FIELD } from "../../components/group-strip/hooks/use-group-query/event-groups.constants";

import { useFacetTree } from "./use-facet-tree";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../graphql/generated/operations";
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

  it("lists every groupable root and the derived periods the API offers for Group", () => {
    const [tags, dates, ...rest] = build("group", fixture);
    const [during, start, end] = dates?.children ?? [];

    expect(rest).toStrictEqual([]);
    expect(tags?.label).toBe("Tag");
    expect(tags?.value).toBe("tag:*");
    expect(valuesOf(tags?.children ?? [])).toStrictEqual(
      fixture.filter((root) => !root.isDerived).map((root) => root.id),
    );
    expect(valuesOf(during?.children ?? [])).toStrictEqual([
      "during-year",
      "during-month",
      "during-week",
      "during-day",
    ]);
    expect(outline(start?.children ?? [])).toStrictEqual([
      ["year", "Year", []],
      ["month", "Month", []],
      ["week", "Week", []],
      ["day", "Day", []],
      ["weekday", "Weekday", []],
      ["hour", "Hour", []],
    ]);
    expect(valuesOf(end?.children ?? [])).toStrictEqual([
      "end-year",
      "end-month",
      "end-week",
      "end-day",
      "end-weekday",
      "end-hour",
    ]);
  });

  it("leaves out a derived root the page has no period to label", () => {
    const values = JSON.stringify(outline(build("group", fixture)));

    expect(values).not.toContain("duration");
  });

  it("lists leaf tags under each root for Group, a shared tag keyed by its path", () => {
    const facets = [
      facet({
        id: "root",
        name: "Root",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "a",
            name: "A",
            names: ["A"],
            path: "a",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "shared",
            name: "Shared",
            names: ["Shared"],
            parents: ["A"],
            path: "shared",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "shared",
            name: "Shared",
            names: ["Shared", "Shared"],
            parents: ["Shared"],
            path: "shared_shared",
          }),
        ],
      }),
    ];
    const [tags] = build("group", facets);

    expect(JSON.stringify(outline(tags?.children ?? []))).toContain(
      "shared@@shared_shared",
    );
    expect(JSON.stringify(outline(build("group", fixture)))).toContain(
      "body_luminary_sun",
    );
  });

  it("lists only roots with tags beneath, and their branches, for Sort", () => {
    const [tags, ...rest] = build("sort", fixture);
    const roots = tags?.children ?? [];

    expect(rest).toStrictEqual([]);
    expect(roots.map((root) => root.value)).toStrictEqual(
      fixture.filter((root) => !root.isDerived).map((root) => `tag:${root.id}`),
    );
    expect(JSON.stringify(outline(roots))).not.toContain("body_luminary_sun");
    expect(JSON.stringify(outline(roots))).toContain("aspect_simple_major");
  });

  it("offers Select the same tag roots as Sort, with no derived period", () => {
    expect(outline(build("select", fixture))).toStrictEqual(
      outline(build("sort", fixture)),
    );
  });

  it("limits the roots to those a selected column names or holds", () => {
    const [tags] = build("sort", fixture, [
      "tag:aspect",
      "planetary_direction",
    ]);

    expect(tags?.children?.map((root) => root.value)).toStrictEqual([
      "tag:aspect",
      "tag:planetary",
    ]);
  });

  it("keeps a tag its flag hides as a folder while a tag beneath is offered", () => {
    const facets = [
      facet({
        id: "root",
        name: "Root",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "parent",
            isSortable: false,
            name: "Parent",
            names: ["Parent"],
            path: "parent",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "child",
            name: "Child",
            names: ["Parent", "Child"],
            path: "parent_child",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "leaf",
            name: "Leaf",
            names: ["Parent", "Child", "Leaf"],
            path: "parent_child_leaf",
          }),
        ],
      }),
    ];

    expect(outline(build("sort", facets))).toStrictEqual([
      [
        "tag:*",
        "Tag",
        [
          [
            "tag:root",
            "Root",
            [["parent*", "Parent", [["child", "Child", []]]]],
          ],
        ],
      ],
    ]);
  });

  it("drops a root its flag hides when no tag beneath it is offered", () => {
    const facets = [
      facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
      facet({ id: "shown", name: "Shown" }),
    ];

    expect(outline(build("group", facets))).toStrictEqual([
      ["tag:*", "Tag", [["shown", "Shown", []]]],
    ]);
  });

  it("lists a Date folder beside the Tags row, holding During, Start and End", () => {
    const facets = [
      facet({ id: "temporality", name: "Temporality" }),
      ...DERIVED_FACETS,
    ];
    const [tags, dates, ...rest] = build("group", facets);
    const temporality = tags?.children?.find(
      (row) => row.label === "Temporality",
    );

    expect(rest).toStrictEqual([]);
    expect(tags?.value).toBe(ALL_TAGS_FIELD);
    expect(dates?.label).toBe("Date");
    expect(dates?.value).toBe("date");
    expect(dates?.children?.map((row) => row.label)).toStrictEqual([
      "During",
      "Start",
      "End",
    ]);
    expect(temporality?.children).toBeUndefined();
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
    const rows = build("group", [facet({ id: "body", name: "Body" })]);

    expect(rows.map((row) => row.label)).toStrictEqual(["Tag"]);
  });

  it("lists nothing when the API offers no root", () => {
    expect(build("group", [])).toStrictEqual([]);
  });

  describe("tag rows", () => {
    const body = facet({
      id: "body",
      name: "Body",
      values: [
        facetValue({
          count: 3,
          depth: 1,
          id: "planet",
          name: "Planet",
          names: ["Planet"],
          path: "planet",
        }),
        facetValue({
          count: 2,
          depth: 2,
          id: "personal",
          isGroupable: false,
          name: "Personal",
          names: ["Planet", "Personal"],
          path: "planet_personal",
        }),
        facetValue({
          count: 1,
          depth: 3,
          id: "venus",
          name: "Venus",
          names: ["Planet", "Personal", "Venus"],
          parents: ["Benefic"],
          path: "planet_personal_venus",
        }),
        facetValue({
          count: 1,
          depth: 1,
          id: "benefic",
          name: "Benefic",
          names: ["Benefic"],
          path: "benefic",
        }),
        facetValue({
          count: 1,
          depth: 2,
          id: "venus",
          name: "Venus",
          names: ["Benefic", "Venus"],
          note: "Love",
          parents: ["Personal"],
          path: "benefic_venus",
        }),
        facetValue({
          count: 1,
          depth: 1,
          id: "point",
          isGroupable: false,
          name: "Point",
          names: ["Point"],
          path: "point",
        }),
      ],
    });

    function rows(
      capability: UseFacetTreeProperties["capability"],
    ): CascaderNode[] {
      return build(capability, [body])[0]?.children?.[0]?.children ?? [];
    }

    it("lists a tag under two parents as a row under each, with one id and an also-under cue", () => {
      const [planet, benefic] = rows("group");
      const underPlanet = planet?.children?.[0]?.children?.[0];
      const underBenefic = benefic?.children?.[0];

      expect(underPlanet?.value).toBe("venus@@planet_personal_venus");
      expect(underBenefic?.value).toBe("venus@@benefic_venus");
      expect(underPlanet?.description).toBe("1 event · also Benefic");
      expect(underBenefic?.description).toBe("Love · 1 event · also Personal");
    });

    it("keeps a tag the menu leaves out as a folder, and drops one with nothing offered beneath", () => {
      const [planet] = rows("group");

      expect(rows("group").map((row) => row.label)).toStrictEqual([
        "Planet",
        "Benefic",
      ]);
      expect(planet?.children?.[0]?.label).toBe("Personal");
      expect(planet?.children?.[0]?.data).toStrictEqual({ folder: true });
      expect(planet?.data).toBeUndefined();
    });

    it("lists only the tags with tags beneath them, each once, for Sort", () => {
      const sorted = rows("sort");

      expect(sorted.map((row) => row.label)).toStrictEqual([
        "Planet",
        "Benefic",
      ]);
      expect(sorted[0]?.children?.map((row) => row.label)).toStrictEqual([
        "Personal",
      ]);
      expect(sorted[1]?.children).toBeUndefined();
    });

    it("holds the tags of a root the menu leaves out in its folder, listing none at the top", () => {
      const duration = facet({
        id: "duration",
        isGroupable: false,
        name: "Duration",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            id: "hours",
            name: "Hours",
            names: ["Hours"],
            path: "hours",
          }),
        ],
      });
      const [tags] = build("group", [duration]);

      expect(tags?.children).toHaveLength(1);
      expect(tags?.children?.[0]?.data).toStrictEqual({ folder: true });
      expect(tags?.children?.[0]?.children?.[0]?.label).toBe("Hours");
    });

    it("describes a tag by its note and event count, and draws its icon", () => {
      const [item] = rows("group");

      expect(item?.icon).toBeDefined();
      expect(item?.description).toBe("3 events");
      expect(rows("group")[1]?.children?.[0]?.description).toBe(
        "Love · 1 event · also Personal",
      );
    });

    it("nests rows strictly from their depth in the tag data", () => {
      const sign = facet({
        id: "sign",
        name: "Sign",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "z",
            name: "Zodiac",
            names: ["Zodiac"],
            path: "zodiac",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "a",
            name: "Aries",
            names: ["Zodiac", "Aries"],
            path: "zodiac_aries",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "e",
            name: "Zodiac Element",
            names: ["Zodiac", "Element"],
            path: "zodiac_element",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "f",
            name: "Fire",
            names: ["Zodiac", "Element", "Fire"],
            path: "zodiac_element_fire",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "d",
            name: "Dignity",
            names: ["Dignity"],
            path: "dignity",
          }),
        ],
      });
      const [zodiac, dignity] =
        build("group", [sign])[0]?.children?.[0]?.children ?? [];

      expect(dignity?.label).toBe("Dignity");
      expect(zodiac?.children?.map((row) => row.label)).toStrictEqual([
        "Aries",
        "Zodiac Element",
      ]);
      expect(
        zodiac?.children?.[1]?.children?.map((row) => row.label),
      ).toStrictEqual(["Fire"]);
    });

    it("draws API tag names while deriving lead symbols from path leaves", () => {
      const facets = [
        facet({
          id: "aspect",
          name: "Aspect",
          values: [
            facetValue({
              count: 2,
              depth: 1,
              id: "major",
              name: "Major",
              names: ["Major"],
              path: "major",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "major-conjunction",
              name: "Major Conjunction",
              names: ["Major", "Conjunction"],
              path: "major_conjunction",
            }),
          ],
        }),
        facet({
          id: "planetary",
          name: "Planetary",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "synodic",
              name: "Synodic",
              names: ["Synodic"],
              path: "synodic",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "synodic-conjunction",
              name: "Synodic Conjunction",
              names: ["Synodic", "Conjunction"],
              path: "synodic_conjunction",
            }),
          ],
        }),
      ];
      const [aspect, phase] = build("group", facets)[0]?.children ?? [];
      const majorConjunction = aspect?.children?.[0]?.children?.[0];
      const synodicConjunction = phase?.children?.[0]?.children?.[0];

      expect(aspect?.children?.[0]?.label).toBe("Major");
      expect(majorConjunction?.label).toBe("Major Conjunction");
      expect(majorConjunction?.keywords).toStrictEqual([
        "Major Conjunction",
        "Major / Conjunction",
      ]);
      expect(majorConjunction?.icon).toMatchObject({
        props: { label: "Major / Conjunction" },
      });
      expect(synodicConjunction?.label).toBe("Synodic Conjunction");
    });
  });

  it("never lists a tag twice, nor lifts the tags beneath a repeat into the level above", () => {
    const tag = (
      depth: number,
      id: string,
      path: string,
    ): FacetValueFieldsFragment =>
      facetValue({ count: 1, depth, id, name: id.toUpperCase(), path });
    const planet = facet({
      id: "planet",
      name: "Planet",
      values: [
        tag(1, "a", "a"),
        tag(2, "shared", "a_shared"),
        tag(3, "kid", "a_shared_kid"),
        tag(4, "leaflet", "a_shared_kid_leaflet"),
        tag(1, "b", "b"),
        tag(2, "shared", "b_shared"),
        tag(3, "kid", "b_shared_kid"),
        tag(4, "leaflet", "b_shared_kid_leaflet"),
      ],
    });
    const labels = JSON.stringify(outline(build("sort", [planet])));

    expect(labels.match(/"SHARED"/g)).toHaveLength(1);
    expect(labels.match(/"KID"/g)).toHaveLength(1);
  });

  it("gives a tag beneath a shared one a value of its own under each parent", () => {
    const tag = (
      depth: number,
      id: string,
      path: string,
      parents: string[] = [],
    ): FacetValueFieldsFragment =>
      facetValue({ count: 1, depth, id, name: id, parents, path });
    const aspect = facet({
      id: "aspect",
      name: "Aspect",
      values: [
        tag(1, "compound", "compound"),
        tag(2, "stellium", "compound_stellium", ["Harmonic 1"]),
        tag(3, "3-body", "compound_stellium_3-body"),
        tag(1, "harmonic-1", "harmonic-1"),
        tag(2, "stellium", "harmonic-1_stellium", ["Compound"]),
        tag(3, "3-body", "harmonic-1_stellium_3-body"),
      ],
    });
    const [tags] = build("group", [aspect]);
    const parents = tags?.children?.[0]?.children ?? [];

    expect(
      parents.flatMap((parent) =>
        valuesOf(parent.children?.[0]?.children ?? []),
      ),
    ).toStrictEqual([
      "3-body@@compound_stellium_3-body",
      "3-body@@harmonic-1_stellium_3-body",
    ]);
  });

  it("lists the Date folder alone without tag roots", () => {
    const rows = build("group", DERIVED_FACETS);

    expect(rows.map((row) => row.label)).toStrictEqual(["Date"]);
    expect(rows.map((row) => row.value)).not.toContain(ALL_TAGS_FIELD);
  });

  it("leaves a derived root the page has no period for out of the Group tree", () => {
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

    it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
      "lists no Date folder in %s",
      (layout) => {
        expect(withLayout(layout)).toStrictEqual([]);
      },
    );

    it("keeps the Tags row where the Date folder is left out", () => {
      const rows = renderHook(() =>
        useFacetTree({
          capability: "group",
          facets: [facet({ id: "body", name: "Body" }), ...DERIVED_FACETS],
          layout: "calendar-month",
        }),
      ).result.current.items;

      expect(rows.map((row) => row.label)).toStrictEqual(["Tag"]);
    });
  });
});
