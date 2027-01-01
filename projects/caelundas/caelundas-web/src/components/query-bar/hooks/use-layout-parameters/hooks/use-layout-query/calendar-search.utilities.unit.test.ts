import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { DATE_FIELD } from "@codebase/presentation";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { setViewportWidth } from "../../../../../../../testing/browser/viewport";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  attributeValue,
  valuedAttribute as createValuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import { dateRule } from "../../../../../../../testing/event-filters";
import { findValuedAttributes } from "../../../../../calendar-frame/events-api.utilities";
import { BASE_COLUMNS } from "../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { ALL_ATTRIBUTES_FIELD } from "../../../use-group-query/event-groups.constants";
import { LAYOUT_NAMES, METRIC_LAYOUTS } from "../../layout-names.constants";

import {
  createAttributeOptions,
  createEventGroupFields,
  describeField,
  getCalendarReloadKey,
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
    reads: ["table", "list", "grid"],
  },
  {
    change: { selecting: { attributes: ["start"] } },
    name: "select",
    reads: ["table", "list", "grid", ...METRIC_LAYOUTS],
  },
  {
    change: { pagination: { page: 2, size: 100 } },
    name: "page",
    reads: ["table", "list", "grid"],
  },
  {
    change: { pagination: { page: 1, size: 250 } },
    name: "size",
    reads: ["table", "list", "grid"],
  },
  {
    change: { display: ["colors", "compare"] },
    name: "compare",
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
        filtering: { rules: [dateRule("2026-03-01")] },
        layout: "table",
        selecting: { attributes: ["name"] },
        "skyfield.lon": 10,
        sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
      });

      expect(search).toMatchObject({
        filtering: { rules: [dateRule("2026-03-01")] },
        layout: "table",
        selecting: { attributes: ["name"] },
        "skyfield.lon": 10,
        sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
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
      expect(readCalendarSearch({ "skyfield.lon": 10 })).not.toHaveProperty(
        "skyfield.lon",
      );
    });
  });

  describe(getCalendarReloadKey, () => {
    it("keeps the sky keys out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          filtering: { rules: [dateRule("2026-03-01")] },
          "skyfield.lon": 10,
        }),
      ).toBe(
        getCalendarReloadKey({
          filtering: { rules: [dateRule("2026-03-01")] },
          "skyfield.lon": 20,
        }),
      );
      expect(
        getCalendarReloadKey({
          filtering: { rules: [dateRule("2026-03-01")] },
        }),
      ).not.toBe(
        getCalendarReloadKey({
          filtering: { rules: [dateRule("2026-04-01")] },
        }),
      );
    });

    it("keys a link with no layout on the one its width opens on, and a link with a layout on its own", () => {
      setViewportWidth(1280);
      const desktop = getCalendarReloadKey({
        filtering: { rules: [dateRule("2026-03-01")] },
      });

      setViewportWidth(375);

      expect(
        getCalendarReloadKey({
          filtering: { rules: [dateRule("2026-03-01")] },
        }),
      ).not.toBe(desktop);

      const phone = getCalendarReloadKey({ layout: "calendar-week" });

      setViewportWidth(1280);

      expect(getCalendarReloadKey({ layout: "calendar-week" })).toBe(phone);
    });

    it("keeps the icons and open groups out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          display: ["colors", "icons"],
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

  describe("attribute options", () => {
    const bodies = createValuedAttribute({
      icon: "globe",
      id: "body",
      name: "Body",
      note: "The bodies an event involves.",
      section: "Body",
      values: [
        attributeValue({
          count: 2,
          icon: "moon",
          id: "body-moon",
          name: "Moon",
          note: "The Moon.",
          section: "Luminaries",
        }),
        attributeValue({
          count: 1,
          id: "body-mars",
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
      const [moon, mars] = createAttributeOptions(bodies, bodies.values);

      expect(moon?.icon).toBeDefined();
      expect(moon?.value).toBe("body-moon");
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
      const [moon] = createAttributeOptions(bodies, bodies.values);

      expect(moon?.keywords).toStrictEqual([
        "Moon",
        "Body / Moon",
        "Body Moon",
        "Body",
        "Luminaries",
      ]);
    });
  });

  let fields: ReturnType<typeof createEventGroupFields> = [];

  /**
   * The field with an id, which the seeded attributes are known to have.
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
      fields = createEventGroupFields(await findValuedAttributes(client));
    });

    describe(createEventGroupFields, () => {
      it("gives no attribute root the key of a column or a derived field", () => {
        const taken = new Set<string>([
          ALL_ATTRIBUTES_FIELD,
          ...BASE_COLUMNS.map(({ id }) => id),
          DATE_FIELD,
          // The filters read off an event's columns.
          "hour",
          "text",
          "weekday",
          ...fields.filter((field) => field.isDerived).map(({ id }) => id),
        ]);
        // A field of the event itself, such as the duration, is its own column.
        const roots = fields.filter(
          (field) => !field.isDerived && field.eventField === undefined,
        );

        expect(roots.filter(({ id }) => taken.has(id))).toStrictEqual([]);
      });

      it("offers each attribute field with its heading and values, then the derived fields", () => {
        expect(fields.map(({ id }) => id)).toStrictEqual([
          "kind",
          "body",
          "body-type",
          "body-polarity",
          "sign",
          "element",
          "sign-portion",
          "temporality",
          "simple-aspect",
          "direction",
          "duration",
          "century",
          "decade",
          "year",
          "month",
          "week",
          "day",
          "weekday",
          "hour",
          "end-century",
          "end-decade",
          "end-year",
          "end-month",
          "end-week",
          "end-day",
          "end-weekday",
          "end-hour",
        ]);
        expect(fieldOf("body")).toMatchObject({
          isDefault: false,
          section: "Body",
        });
        expect(fieldOf("kind").isDefault).toBe(true);
        expect(fieldOf("body").values.map((value) => value.id)).toStrictEqual([
          "body-sun",
          "body-mercury",
          "body-venus",
          "body-mars",
          "body-saturn",
        ]);
        expect(
          fieldOf("body").options.map((option) => option.value),
        ).toStrictEqual(fieldOf("body").values.map((value) => value.id));
      });
    });

    describe("derived fields", () => {
      it("leads a date group with its period's glyph, and its icon to fall back on", () => {
        expect(fieldOf("month").icon).toMatchObject({
          props: { icon: "calendar-days", label: "Start / Month" },
        });
      });

      it("describes a derived field the page has no period for, with no event field", () => {
        const [field] = createEventGroupFields([
          createValuedAttribute({
            id: "fortnight",
            isDerived: true,
            name: "Fortnight",
          }),
        ]);

        expect(field?.label).toBe("Fortnight");
        expect(field?.eventField).toBeUndefined();
      });

      it("names a period of the start and of the end, nested beneath their edge", () => {
        expect(fieldOf("month")).toMatchObject({
          description: "The month an event starts in",
          eventField: { name: "Start", slug: "start" },
          label: "Start / Month",
          menuLabel: "Month",
        });
        expect(fieldOf("end-month")).toMatchObject({
          description: "The month an event ends in",
          eventField: { name: "End", slug: "end" },
          label: "End / Month",
          menuLabel: "Month",
        });
      });
    });
  });
});
