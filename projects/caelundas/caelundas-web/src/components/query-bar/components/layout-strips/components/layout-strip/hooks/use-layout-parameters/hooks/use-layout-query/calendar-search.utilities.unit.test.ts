import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  facet as createFacet,
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { setViewportWidth } from "../../../../../../../../../../../testing/viewport";
import { findFacets } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { BASE_COLUMNS } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { DERIVED_FIELD_ID_SET } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../../../../../group-strip/hooks/use-group-query/event-groups.constants";
import { LAYOUT_NAMES, METRIC_LAYOUTS } from "../../layout-names.constants";

import {
  createEventGroupFields,
  createTagOptions,
  describeRoot,
  getCalendarReloadKey,
  getDefaultGrouping,
  listOfferedValues,
  readCalendarSearch,
  resolveEventGrouping,
  validateCalendarSearch,
} from "./calendar-search.utilities";

// What each parameter changes in a link, and the layouts whose load reads it.
const KEY_PARAMETERS: readonly {
  change: Readonly<Record<string, unknown>>;
  name: string;
  reads: readonly string[];
}[] = [
  { change: { "layout.symbols": "emojis" }, name: "layout.symbols", reads: [] },
  {
    change: { "layout.colors": false },
    name: "layout.colors",
    reads: ["table"],
  },
  {
    change: { "select.columns": ["start"] },
    name: "select.columns",
    reads: ["table"],
  },
  { change: { page: 2 }, name: "page", reads: ["table"] },
  { change: { limit: 50 }, name: "limit", reads: ["table"] },
  {
    change: { "layout.scale": "week" },
    name: "layout.scale",
    reads: ["timeline"],
  },
  {
    change: { "layout.compare": true },
    name: "layout.compare",
    reads: METRIC_LAYOUTS,
  },
  {
    change: { "select.metrics": ["SPANS"] },
    name: "select.metrics",
    reads: METRIC_LAYOUTS,
  },
];

const client = createTestQueryClient();

describe("calendar search", () => {
  beforeEach(() => {
    client.clear();
  });

  describe(validateCalendarSearch, () => {
    it("composes the query, layout and skyfield readers", () => {
      const search = validateCalendarSearch({
        layout: "table",
        "layout.date": "2026-03-01",
        "select.columns": ["name"],
        "skyfield.lat": 10,
        sort: [{ field: "name", order: "ASCENDING" }],
      });

      expect(search).toMatchObject({
        layout: "table",
        "layout.date": "2026-03-01",
        "select.columns": ["name"],
        "skyfield.lat": 10,
        sort: [{ field: "name", order: "ASCENDING" }],
      });
    });

    it("opens a stale link on its defaults, ignoring the keys it no longer knows", () => {
      const stale = {
        ad: "c",
        color: { field: "type" },
        colors: false,
        columns: ["name"],
        compare: true,
        date: "2026-03-01",
        metrics: ["events"],
        "sky.surfaceOpacity": 0.7,
        "skyfield.surfaceOpacity": 0.7,
        symbols: "emojis",
      };

      expect(validateCalendarSearch(stale)).toStrictEqual(
        validateCalendarSearch({}),
      );
    });
  });

  describe(readCalendarSearch, () => {
    it("leaves the backdrop's keys out, so a sky change does not re-render the page", () => {
      expect(readCalendarSearch({ "skyfield.lat": 10 })).not.toHaveProperty(
        "skyfield.lat",
      );
    });
  });

  describe(getCalendarReloadKey, () => {
    it("keeps the sky keys out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          "layout.date": "2026-03-01",
          "skyfield.lat": 10,
        }),
      ).toBe(
        getCalendarReloadKey({
          "layout.date": "2026-03-01",
          "skyfield.lat": 20,
        }),
      );
      expect(getCalendarReloadKey({ "layout.date": "2026-03-01" })).not.toBe(
        getCalendarReloadKey({ "layout.date": "2026-04-01" }),
      );
    });

    it("keys a link with no layout on the one its width opens on, and a link with a layout on its own", () => {
      setViewportWidth(1280);
      const desktop = getCalendarReloadKey({ "layout.date": "2026-03-01" });

      setViewportWidth(375);

      expect(getCalendarReloadKey({ "layout.date": "2026-03-01" })).not.toBe(
        desktop,
      );

      const phone = getCalendarReloadKey({ layout: "calendar-week" });

      setViewportWidth(1280);

      expect(getCalendarReloadKey({ layout: "calendar-week" })).toBe(phone);
    });

    it("keeps the all-day state, open groups and folded strips out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          fold: "select",
          "layout.ad": "c",
          open: ["/0:Body"],
        }),
      ).toBe(getCalendarReloadKey({}));
    });

    it.each(KEY_PARAMETERS)(
      "reloads for $name only on the layouts that read it",
      ({ change, name, reads }) => {
        for (const layout of LAYOUT_NAMES) {
          const plain = getCalendarReloadKey({ layout });
          const changed = getCalendarReloadKey({ ...change, layout });

          expect(changed !== plain, `${name} on ${layout}`).toBe(
            reads.includes(layout),
          );
        }
      },
    );

    it("reads a link with no layout as the month does, for the parameters a layout reads", () => {
      setViewportWidth(1280);

      expect(getCalendarReloadKey({ "layout.compare": true })).toBe(
        getCalendarReloadKey({}),
      );

      setViewportWidth(375);

      // The phone opens on the table, which reads the colors.
      expect(getCalendarReloadKey({ "layout.colors": false })).not.toBe(
        getCalendarReloadKey({}),
      );

      setViewportWidth(1280);
    });
  });

  describe("event filter fields utilities", () => {
    describe("tag icons and notes", () => {
      const facet = createFacet({
        icon: "globe",
        id: "tag-body",
        name: "Body",
        note: "The bodies an event involves.",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            icon: "moon",
            id: "tag-moon",
            name: "Moon",
            names: ["Moon"],
            note: "The Moon.",
            path: "moon",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-sun",
            name: "Sun",
            names: ["Sun"],
            path: "sun",
          }),
        ],
      });

      it("describes a root by its own note", () => {
        expect(describeRoot(facet)).toBe("The bodies an event involves.");
      });

      it("gives a tag option its icon and carries its note", () => {
        const [moon, sun] = createTagOptions(listOfferedValues(facet.values));

        expect(moon?.icon).toBeDefined();
        expect(moon?.data).toStrictEqual({
          depth: 0,
          folder: false,
          name: "Moon",
          note: "The Moon.",
          parents: [],
          path: "moon",
        });
        expect(sun?.icon).toBeDefined();
        expect(sun?.data).toStrictEqual({
          depth: 0,
          folder: false,
          name: "Sun",
          parents: [],
          path: "sun",
        });
      });
    });

    describe("a tag under two parents", () => {
      const facet = createFacet({
        icon: null,
        id: "body",
        name: "Body",
        note: null,
        values: [
          facetValue({
            count: 3,
            depth: 1,
            id: "benefic",
            name: "Benefic",
            names: ["Benefic"],
            parents: [],
            path: "benefic",
          }),
          facetValue({
            count: 2,
            depth: 2,
            id: "venus",
            name: "Venus",
            names: ["Benefic", "Venus"],
            parents: ["Planet"],
            path: "benefic_venus",
          }),
          facetValue({
            count: 5,
            depth: 1,
            id: "planet",
            name: "Planet",
            names: ["Planet"],
            parents: [],
            path: "planet",
          }),
          facetValue({
            count: 2,
            depth: 2,
            id: "venus",
            name: "Venus",
            names: ["Planet", "Venus"],
            parents: ["Benefic"],
            path: "planet_venus",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "other",
            name: "Other Venus",
            names: ["Planet", "Other", "Venus"],
            parents: [],
            path: "planet_other_venus",
          }),
        ],
      });

      it("is one option a place, with one value, and says where else it sits", () => {
        const options = createTagOptions(listOfferedValues(facet.values));

        expect(options.map((option) => option.value)).toStrictEqual([
          "benefic",
          "venus",
          "planet",
          "venus",
          "other",
        ]);
        expect(options[1]?.data).toMatchObject({
          parents: ["Planet"],
        });
        expect(options[0]?.data).toMatchObject({ parents: [] });
      });

      it("draws each option's API name in its label, data, and keywords", () => {
        const options = createTagOptions(listOfferedValues(facet.values));

        expect(options.map((option) => option.label)).toStrictEqual([
          "Benefic",
          "Venus",
          "Planet",
          "Venus",
          "Other Venus",
        ]);
        expect(options[4]?.data).toMatchObject({ name: "Other Venus" });
        expect(options[4]?.keywords).toStrictEqual([
          "Other Venus",
          "Planet / Other / Venus",
        ]);
      });
    });

    describe("tags a menu leaves out", () => {
      const facet = createFacet({
        icon: null,
        id: "zodiac",
        name: "Sign",
        note: null,
        values: [
          facetValue({
            count: 3,
            depth: 1,
            id: "sign",
            isFilterable: false,
            name: "Sign",
            names: ["Sign"],
            path: "sign",
          }),
          facetValue({
            count: 2,
            depth: 2,
            id: "aries",
            name: "Aries",
            names: ["Sign", "Aries"],
            path: "sign_aries",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "empty",
            isFilterable: false,
            name: "Empty",
            names: ["Empty"],
            path: "empty",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "ingress",
            name: "Ingress",
            names: ["Ingress"],
            path: "ingress",
          }),
        ],
      });

      it("lists them as folders when a tag beneath is offered, and drops them with none, for the Filter menu", () => {
        const options = createTagOptions(
          listOfferedValues(facet.values, "isFilterable"),
        );

        expect(options.map((option) => option.value)).toStrictEqual([
          "sign",
          "aries",
          "ingress",
        ]);
        expect(options[0]?.data).toMatchObject({ folder: true });
        expect(options[1]?.data).toMatchObject({ folder: false });
      });

      it("lists a folder for a tag whose offered tag sits past others that are not", () => {
        const deep = createFacet({
          id: "deep",
          name: "Deep",
          values: [
            facetValue({
              count: 3,
              depth: 1,
              id: "top",
              isFilterable: false,
              name: "Top",
              names: ["Top"],
              path: "top",
            }),
            facetValue({
              count: 2,
              depth: 2,
              id: "middle",
              isFilterable: false,
              name: "Middle",
              names: ["Top", "Middle"],
              path: "top_middle",
            }),
            facetValue({
              count: 1,
              depth: 3,
              id: "bottom",
              name: "Bottom",
              names: ["Top", "Middle", "Bottom"],
              path: "top_middle_bottom",
            }),
          ],
        });

        expect(
          listOfferedValues(deep.values, "isFilterable").map(
            ({ folder, value }) => [value.id, folder],
          ),
        ).toStrictEqual([
          ["top", true],
          ["middle", true],
          ["bottom", false],
        ]);
      });

      it("lists every tag when no menu is named", () => {
        expect(createTagOptions(listOfferedValues(facet.values))).toHaveLength(
          4,
        );
        expect(listOfferedValues(facet.values)).toHaveLength(4);
      });
    });
  });

  let fields: ReturnType<typeof createEventGroupFields> = [];

  /**
   * The field with an id, which the seeded facets are known to have.
   */
  function fieldOf(id: string): (typeof fields)[number] {
    const field = fields.find((candidate) => candidate.id === id);

    if (field === undefined) {
      throw new Error(`No field ${id}`);
    }

    return field;
  }

  describe("event group fields", () => {
    beforeAll(async () => {
      serveCalendarApi();
      fields = createEventGroupFields(await findFacets(client));
    });

    describe(createEventGroupFields, () => {
      it("gives no tag root the key of a column or a derived field", () => {
        const taken = new Set<string>([
          ALL_TAGS_FIELD,
          ...BASE_COLUMNS.map(({ id }) => id),
          ...DERIVED_FIELD_ID_SET,
          ...fields.filter((field) => field.isDerived).map(({ id }) => id),
        ]);
        const roots = fields.filter((field) => !field.isDerived);

        expect(roots.filter(({ id }) => taken.has(id))).toStrictEqual([]);
      });

      it("offers each tag root with the names at each depth, then the derived fields", () => {
        expect(fields.map(({ id }) => id)).toStrictEqual([
          "aspect",
          "body",
          "element",
          "planetary",
          "sign",
          "year",
          "month",
          "week",
          "day",
          "weekday",
          "hour",
          "end-year",
          "end-month",
          "end-week",
          "end-day",
          "end-weekday",
          "end-hour",
          "during-year",
          "during-month",
          "during-week",
          "during-day",
          "duration",
        ]);
        expect(fields.find(({ id }) => id === "aspect")?.levels).toStrictEqual([
          ["Simple"],
          ["Major"],
          ["Conjunct", "Square"],
        ]);
      });
    });

    describe("derived fields", () => {
      it("gives a derived root its own icon when the data names none", () => {
        const [month] = createEventGroupFields([
          createFacet({
            icon: null,
            id: "month",
            isDerived: true,
            name: "Month",
          }),
        ]);

        expect(month?.icon).toMatchObject({ props: { name: "calendar-days" } });
      });

      it("describes a derived root the page has no period for, with no edge", () => {
        expect(fieldOf("duration").edge).toBeUndefined();
      });

      it("names a period a During group covers, nested beneath During", () => {
        expect(fieldOf("during-month")).toMatchObject({
          description: "The months an event covers",
          edge: "during",
          label: "During / Month",
          menuLabel: "Month",
        });
      });

      it("names a period of the start and of the end, nested beneath their edge", () => {
        expect(fieldOf("month")).toMatchObject({
          description: "The month an event starts in",
          edge: "start",
          label: "Start / Month",
          menuLabel: "Month",
        });
        expect(fieldOf("end-month")).toMatchObject({
          description: "The month an event ends in",
          edge: "end",
          label: "End / Month",
          menuLabel: "Month",
        });
      });
    });

    describe("a tag's icon, note and parent", () => {
      const iconFields = createEventGroupFields([
        facet({
          id: "aspect",
          name: "Aspect",
          values: [
            facetValue({
              count: 2,
              depth: 1,
              icon: "orbit",
              id: "simple",
              name: "Simple",
              names: ["Simple"],
              note: "Two bodies",
              path: "simple",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "major",
              name: "Major",
              names: ["Simple", "Major"],
              path: "simple_major",
            }),
          ],
        }),
      ]);

      it("carries a tag's icon and note, and the id of the tag above it", () => {
        const [simple] = iconFields[0]?.nodes ?? [];

        expect(simple?.icon).toBeDefined();
        expect(simple?.note).toBe("Two bodies");
        expect(simple?.parentId).toBeNull();
      });

      it("names the tag above a deeper tag", () => {
        const deeper = createEventGroupFields([
          facet({
            id: "aspect",
            name: "Aspect",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "a",
                name: "A",
                names: ["A"],
                path: "a",
              }),
              facetValue({
                count: 2,
                depth: 2,
                id: "b",
                name: "B",
                names: ["A", "B"],
                path: "a_b",
              }),
              facetValue({
                count: 1,
                depth: 3,
                id: "c",
                name: "C",
                names: ["A", "B", "C"],
                path: "a_b_c",
              }),
            ],
          }),
        ]);

        expect(
          deeper[0]?.nodes.map((node) => [node.id, node.parentId]),
        ).toStrictEqual([
          ["a", null],
          ["b", "a"],
        ]);
      });
    });

    describe(getDefaultGrouping, () => {
      it("opens on the tag roots, then each depth of tags beneath them", () => {
        const grouping = getDefaultGrouping(fields);
        const roots = fields
          .filter((field) => !field.isDerived)
          .map((field) => field.id);

        expect(roots.length).toBeGreaterThan(1);
        expect(grouping.map((level) => level.depth)).toStrictEqual([
          undefined,
          1,
          2,
          3,
        ]);
        expect(grouping.every((level) => level.field === ALL_TAGS_FIELD)).toBe(
          true,
        );
        expect(grouping[0]?.tags).toStrictEqual(roots);
        expect(grouping[2]?.tags).toStrictEqual([
          "aspect_simple_major",
          "planetary_direction_retrograde",
        ]);
      });

      it("is no grouping when the data has no tag root", () => {
        expect(getDefaultGrouping([])).toStrictEqual([]);
      });

      it("excludes non-groupable roots and values, deduplicates multi-parent tags, and omits empty depths", () => {
        const customFields = createEventGroupFields([
          facet({
            id: "hidden",
            isGroupable: false,
            name: "Hidden",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "hidden_child",
                name: "Hidden Child",
                names: ["Hidden Child"],
                path: "hidden-child",
              }),
            ],
          }),
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "body_skip",
                isGroupable: false,
                name: "Skip",
                names: ["Skip"],
                path: "skip",
              }),
              facetValue({
                count: 2,
                depth: 2,
                id: "body_venus",
                name: "Venus",
                names: ["Planet", "Venus"],
                parents: ["Benefic"],
                path: "planet_venus",
              }),
              facetValue({
                count: 2,
                depth: 2,
                id: "body_venus",
                name: "Venus",
                names: ["Benefic", "Venus"],
                parents: ["Planet"],
                path: "benefic_venus",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "body_mars",
                isGroupable: false,
                name: "Mars",
                names: ["Planet", "Mars"],
                path: "planet_mars",
              }),
            ],
          }),
        ]);

        expect(getDefaultGrouping(customFields)).toStrictEqual([
          { field: ALL_TAGS_FIELD, tags: ["body"] },
          { depth: 2, field: ALL_TAGS_FIELD, tags: ["body_venus"] },
        ]);

        expect(
          getDefaultGrouping(
            createEventGroupFields([
              facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
            ]),
          ),
        ).toStrictEqual([]);
      });
    });

    describe("nodes", () => {
      it("lists only the tags with tags beneath them, depth first", () => {
        const nodesOf = (id: string): string[] =>
          fields
            .find((field) => field.id === id)
            ?.nodes.map((node) => node.id) ?? [];

        expect(nodesOf("aspect")).toStrictEqual([
          "aspect_simple",
          "aspect_simple_major",
        ]);
        expect(nodesOf("body")).toStrictEqual([]);
        expect(nodesOf("month")).toStrictEqual([]);
      });

      it("names each branch node with its API name while keeping its lead symbol on its path leaf", () => {
        const [field] = createEventGroupFields([
          facet({
            id: "aspect",
            name: "Aspect",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "major",
                name: "Simple Major",
                names: ["Major"],
                path: "major",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "conjunction",
                name: "Major Conjunction",
                names: ["Major", "Conjunction"],
                path: "major_conjunction",
              }),
            ],
          }),
        ]);

        expect(field?.nodes[0]?.name).toBe("Simple Major");
        expect(field?.nodes[0]?.icon).toMatchObject({
          props: { label: "Major" },
        });
      });
    });

    describe(resolveEventGrouping, () => {
      it("drops fields the data lacks and repeats, with no cap on the levels", () => {
        expect(
          resolveEventGrouping(
            [
              { field: "moon" },
              { field: "month" },
              { field: "month" },
              { field: "body" },
              { field: "hour" },
              { field: "year" },
            ],
            fields,
          ),
        ).toStrictEqual([
          { field: "month" },
          { field: "body" },
          { field: "hour" },
          { field: "year" },
        ]);
      });

      it("keeps a parent only when it is a tag with tags beneath it", () => {
        expect(
          resolveEventGrouping(
            [
              {
                field: "aspect",
                parent: "aspect_harmonic_harmonic-1_conjunct",
              },
            ],
            fields,
          ),
        ).toStrictEqual([]);
        expect(
          resolveEventGrouping(
            [{ field: "aspect", parent: "aspect_simple_major" }],
            fields,
          ),
        ).toStrictEqual([{ field: "aspect", parent: "aspect_simple_major" }]);
      });

      it("gives a derived field no parent", () => {
        expect(
          resolveEventGrouping(
            [{ field: "day", parent: "aspect_simple" }],
            fields,
          ),
        ).toStrictEqual([{ field: "day" }]);
      });

      it("lets a field repeat only straight after itself, one tag deeper", () => {
        expect(
          resolveEventGrouping(
            [
              { field: "aspect" },
              { field: "aspect", parent: "aspect_simple" },
              { field: "aspect", parent: "aspect_simple_major" },
            ],
            fields,
          ),
        ).toHaveLength(3);
        expect(
          resolveEventGrouping(
            [
              { field: "aspect" },
              { field: "month" },
              { field: "aspect", parent: "aspect_simple" },
            ],
            fields,
          ),
        ).toStrictEqual([{ field: "aspect" }, { field: "month" }]);
        expect(
          resolveEventGrouping(
            [
              { field: "aspect" },
              { field: "aspect", parent: "aspect_simple_major" },
            ],
            fields,
          ),
        ).toStrictEqual([{ field: "aspect" }]);
      });

      it("strips unknown grouping tag keys and drops levels whose tags are all absent", () => {
        expect(
          resolveEventGrouping(
            [
              {
                field: "aspect",
                tags: ["aspect_simple", "aspect_missing_tag"],
              },
            ],
            fields,
          ),
        ).toStrictEqual([{ field: "aspect", tags: ["aspect_simple"] }]);
        expect(
          resolveEventGrouping(
            [{ field: "aspect", tags: ["aspect_missing_tag"] }],
            fields,
          ),
        ).toStrictEqual([]);
      });

      it("drops the same level twice", () => {
        expect(
          resolveEventGrouping(
            [
              { field: "aspect", parent: "aspect_simple" },
              { field: "aspect", parent: "aspect_simple" },
            ],
            fields,
          ),
        ).toStrictEqual([{ field: "aspect", parent: "aspect_simple" }]);
      });

      it("keeps only known tags in level.tags, deduplicated, and drops levels left empty", () => {
        const flagged = createEventGroupFields([
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "body_luminary_sun",
                name: "Sun",
                names: ["Sun"],
                path: "sun",
              }),
              facetValue({
                count: 1,
                depth: 1,
                id: "body_point_hidden",
                isGroupable: false,
                name: "Hidden",
                names: ["Hidden"],
                path: "hidden",
              }),
              facetValue({
                count: 1,
                depth: 1,
                id: "body_planet_mars",
                name: "Mars",
                names: ["Mars"],
                path: "mars",
              }),
            ],
          }),
        ]);

        expect(
          resolveEventGrouping(
            [
              {
                field: "body",
                parent: null,
                tags: [
                  "body_luminary_sun",
                  "body_point_south-lunar-node",
                  "body_point_hidden",
                  "body_planet_mars",
                  "body_luminary_sun",
                ],
              },
              {
                field: "body",
                tags: [
                  "body_point_south-lunar-node",
                  "body_point_lunar-perigee",
                ],
              },
            ],
            flagged,
          ),
        ).toStrictEqual([
          {
            field: "body",
            tags: [
              "body_luminary_sun",
              "body_point_hidden",
              "body_planet_mars",
            ],
          },
        ]);
      });
    });
  });
});
