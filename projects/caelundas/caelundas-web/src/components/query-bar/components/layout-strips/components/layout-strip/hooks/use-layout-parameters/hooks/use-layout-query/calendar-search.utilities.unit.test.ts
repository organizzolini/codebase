import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../../../../../testing/api/query-client";
import { setViewportWidth } from "../../../../../../../../../../../testing/browser/viewport";
import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  facet as createFacet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { findFacets } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { LAYOUT_NAMES, METRIC_LAYOUTS } from "../../layout-names.constants";

import {
  createEventGroupFields,
  createTagOptions,
  describeField,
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
        sort: [{ direction: "asc", key: "name" }],
      });

      expect(search).toMatchObject({
        layout: "table",
        "layout.date": "2026-03-01",
        "select.columns": ["name"],
        "skyfield.lat": 10,
        sort: [{ direction: "asc", key: "name" }],
      });
    });

    it("opens a stale link on its defaults, ignoring the keys it no longer knows", () => {
      const stale = {
        ad: "c",
        color: { field: "tag:type" },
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

      const phone = getCalendarReloadKey({ layout: "week" });

      setViewportWidth(1280);

      expect(getCalendarReloadKey({ layout: "week" })).toBe(phone);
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

  describe("tag options", () => {
    const bodies = createFacet({
      icon: "globe",
      id: "body",
      name: "Body",
      note: "The bodies an event involves.",
      section: "Body",
      values: [
        facetValue({
          count: 2,
          icon: "moon",
          id: "body_moon",
          name: "Moon",
          note: "The Moon.",
          section: "Luminaries",
        }),
        facetValue({
          count: 1,
          id: "body_mars",
          isFilterable: false,
          name: "Mars",
          section: "Planets",
        }),
      ],
    });

    it("describes a field by its own note", () => {
      expect(describeField(bodies)).toBe("The bodies an event involves.");
    });

    it("gives each option its icon, note, section and event count", () => {
      const [moon, mars] = createTagOptions(
        bodies,
        listOfferedValues(bodies.values),
      );

      expect(moon?.icon).toBeDefined();
      expect(moon?.value).toBe("body_moon");
      expect(moon?.label).toBe("Moon");
      expect(moon?.description).toBe("2 events");
      expect(moon?.data).toStrictEqual({
        name: "Moon",
        note: "The Moon.",
        section: "Luminaries",
      });
      expect(mars?.description).toBe("1 event");
      expect(mars?.data).toStrictEqual({ name: "Mars", section: "Planets" });
    });

    it("finds an option by its name, field, heading and section", () => {
      const [moon] = createTagOptions(bodies, listOfferedValues(bodies.values));

      expect(moon?.keywords).toStrictEqual([
        "Moon",
        "Body / Moon",
        "Body Moon",
        "Body",
        "Luminaries",
      ]);
    });

    it("lists only the values the menu offers, every one when none is named", () => {
      expect(
        listOfferedValues(bodies.values, "isFilterable").map(({ id }) => id),
      ).toStrictEqual(["body_moon"]);
      expect(listOfferedValues(bodies.values)).toHaveLength(2);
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
      it("offers each tag field with its heading and values, then the derived fields", () => {
        expect(fields.map(({ id }) => id)).toStrictEqual([
          "tag:event-type",
          "tag:body",
          "tag:body-type",
          "tag:body-polarity",
          "tag:sign",
          "tag:element",
          "tag:sign-portion",
          "tag:simple-aspect",
          "tag:direction",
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
        expect(fieldOf("tag:body")).toMatchObject({
          isDefault: false,
          section: "Body",
        });
        expect(fieldOf("tag:event-type").isDefault).toBe(true);
        expect(
          fieldOf("tag:body").values.map((value) => value.id),
        ).toStrictEqual([
          "body_sun",
          "body_mercury",
          "body_venus",
          "body_mars",
          "body_saturn",
        ]);
        expect(
          fieldOf("tag:body").options.map((option) => option.value),
        ).toStrictEqual(fieldOf("tag:body").values.map((value) => value.id));
      });

      it("lets a tag field stand for the derived field of the same name", () => {
        const ids = createEventGroupFields([
          createFacet({ id: "duration", name: "Duration" }),
          createFacet({ id: "duration", isDerived: true, name: "Duration" }),
        ]).map(({ id }) => id);

        expect(ids).toStrictEqual(["tag:duration"]);
      });
    });

    describe("derived fields", () => {
      it("gives a derived field its own icon when the data names none", () => {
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

      it("describes a derived field the page has no period for, with no edge", () => {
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

    describe(getDefaultGrouping, () => {
      it("opens on Event Type alone", () => {
        expect(getDefaultGrouping(fields)).toStrictEqual([
          { field: "tag:event-type" },
        ]);
      });

      it("leaves out a default field the Group menu does not offer", () => {
        expect(
          getDefaultGrouping(
            createEventGroupFields([
              createFacet({ id: "hidden", isGroupable: false, name: "Hidden" }),
            ]),
          ),
        ).toStrictEqual([]);
        expect(getDefaultGrouping([])).toStrictEqual([]);
      });
    });

    describe(resolveEventGrouping, () => {
      it("drops fields the data lacks and repeats, with no cap on the levels", () => {
        expect(
          resolveEventGrouping(
            [
              { field: "tag:moon" },
              { field: "month" },
              { field: "month" },
              { field: "tag:body" },
              { field: "tag:body", tags: ["body_mars"] },
              { field: "hour" },
              { field: "year" },
            ],
            fields,
          ),
        ).toStrictEqual([
          { field: "month" },
          { field: "tag:body" },
          { field: "hour" },
          { field: "year" },
        ]);
      });

      it("keeps the known values picked, each once", () => {
        expect(
          resolveEventGrouping(
            [
              {
                field: "tag:body",
                tags: ["body_mars", "body_missing", "body_mars", "body_sun"],
              },
            ],
            fields,
          ),
        ).toStrictEqual([
          { field: "tag:body", tags: ["body_mars", "body_sun"] },
        ]);
      });

      it("drops a level whose values are all unknown", () => {
        expect(
          resolveEventGrouping(
            [{ field: "tag:body", tags: ["body_missing"] }],
            fields,
          ),
        ).toStrictEqual([]);
      });

      it.each([
        ["the field's own key", ["body", "body_mars"]],
        [
          "every value",
          [
            "body_sun",
            "body_mercury",
            "body_venus",
            "body_mars",
            "body_saturn",
          ],
        ],
        ["no value", []],
      ])("reads a level naming %s as the whole field", (_, tags) => {
        expect(
          resolveEventGrouping([{ field: "tag:body", tags }], fields),
        ).toStrictEqual([{ field: "tag:body" }]);
      });

      it("gives a derived field no values", () => {
        expect(
          resolveEventGrouping([{ field: "day", tags: ["body"] }], fields),
        ).toStrictEqual([{ field: "day" }]);
      });
    });
  });
});
