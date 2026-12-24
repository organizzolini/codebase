import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { setViewportWidth } from "../../../../../../../testing/browser/viewport";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  facet as createFacet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { dateRule } from "../../../../../../../testing/event-filters";
import { findFacets } from "../../../../../calendar-frame/events-api.utilities";
import { BASE_COLUMNS } from "../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import {
  DATE_FIELD,
  DERIVED_FILTERS,
} from "../../../../query-string.constants";
import { ALL_TAGS_FIELD } from "../../../use-group-query/event-groups.constants";
import { LAYOUT_NAMES, METRIC_LAYOUTS } from "../../layout-names.constants";

import {
  createEventGroupFields,
  createTagOptions,
  describeField,
  getCalendarReloadKey,
  listOfferedValues,
  readCalendarSearch,
  validateCalendarSearch,
} from "./calendar-search.utilities";

// What each parameter changes in a link, and the layouts whose load reads it.
const KEY_PARAMETERS: readonly {
  change: Readonly<Record<string, unknown>>;
  name: string;
  reads: readonly string[];
}[] = [
  { change: { display: ["emojis", "colors"] }, name: "emojis", reads: [] },
  {
    change: { display: [] },
    name: "colors",
    reads: ["table"],
  },
  {
    change: { select: ["start"] },
    name: "select",
    reads: ["table"],
  },
  { change: { page: 2 }, name: "page", reads: ["table"] },
  { change: { size: 250 }, name: "size", reads: ["table"] },
  {
    change: { display: ["colors", "compare"] },
    name: "compare",
    reads: METRIC_LAYOUTS,
  },
  {
    change: { select: ["events"] },
    name: "select",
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
        filter: [dateRule("2026-03-01")],
        layout: "table",
        select: ["name"],
        "skyfield.lat": 10,
        sort: [{ field: "name", order: "ASCENDING" }],
      });

      expect(search).toMatchObject({
        filter: [dateRule("2026-03-01")],
        layout: "table",
        select: ["name"],
        "skyfield.lat": 10,
        sort: [{ field: "name", order: "ASCENDING" }],
      });
    });

    it.each(["ad", "columns", "date", "metrics", "symbols"])(
      "refuses a stale link holding %s",
      (key) => {
        expect(() => validateCalendarSearch({ [key]: "c" })).toThrow(key);
      },
    );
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
          filter: [dateRule("2026-03-01")],
          "skyfield.lat": 10,
        }),
      ).toBe(
        getCalendarReloadKey({
          filter: [dateRule("2026-03-01")],
          "skyfield.lat": 20,
        }),
      );
      expect(
        getCalendarReloadKey({ filter: [dateRule("2026-03-01")] }),
      ).not.toBe(getCalendarReloadKey({ filter: [dateRule("2026-04-01")] }));
    });

    it("keys a link with no layout on the one its width opens on, and a link with a layout on its own", () => {
      setViewportWidth(1280);
      const desktop = getCalendarReloadKey({
        filter: [dateRule("2026-03-01")],
      });

      setViewportWidth(375);

      expect(
        getCalendarReloadKey({ filter: [dateRule("2026-03-01")] }),
      ).not.toBe(desktop);

      const phone = getCalendarReloadKey({ layout: "calendar-week" });

      setViewportWidth(1280);

      expect(getCalendarReloadKey({ layout: "calendar-week" })).toBe(phone);
    });

    it("keeps the all-day state, open groups and folded strips out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          display: ["colors", "all-day-contracted"],
          fold: ["select"],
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

      expect(getCalendarReloadKey({ display: ["colors", "compare"] })).toBe(
        getCalendarReloadKey({}),
      );

      setViewportWidth(375);

      // The phone opens on the table, which reads the colors.
      expect(getCalendarReloadKey({ display: [] })).not.toBe(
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
      it("gives no tag root the key of a column or a derived field", () => {
        const taken = new Set<string>([
          ALL_TAGS_FIELD,
          ...BASE_COLUMNS.map(({ id }) => id),
          DATE_FIELD,
          ...DERIVED_FILTERS.map(({ slug }) => slug),
          ...fields.filter((field) => field.isDerived).map(({ id }) => id),
        ]);
        const roots = fields.filter((field) => !field.isDerived);

        expect(roots.filter(({ id }) => taken.has(id))).toStrictEqual([]);
      });

      it("offers each tag field with its heading and values, then the derived fields", () => {
        expect(fields.map(({ id }) => id)).toStrictEqual([
          "event-type",
          "body",
          "body-type",
          "body-polarity",
          "sign",
          "element",
          "sign-portion",
          "simple-aspect",
          "direction",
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
        expect(fieldOf("body")).toMatchObject({
          isDefault: false,
          section: "Body",
        });
        expect(fieldOf("event-type").isDefault).toBe(true);
        expect(fieldOf("body").values.map((value) => value.id)).toStrictEqual([
          "body_sun",
          "body_mercury",
          "body_venus",
          "body_mars",
          "body_saturn",
        ]);
        expect(
          fieldOf("body").options.map((option) => option.value),
        ).toStrictEqual(fieldOf("body").values.map((value) => value.id));
      });

      it("lets a tag field stand for the derived field of the same name", () => {
        const ids = createEventGroupFields([
          createFacet({ id: "duration", name: "Duration" }),
          createFacet({ id: "duration", isDerived: true, name: "Duration" }),
        ]).map(({ id }) => id);

        expect(ids).toStrictEqual(["duration"]);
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
  });
});
