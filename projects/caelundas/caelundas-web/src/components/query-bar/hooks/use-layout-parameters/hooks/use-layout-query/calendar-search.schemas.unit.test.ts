import { describe, expect, it } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../testing/event-filters";
import { VIEWS } from "../../../use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";
import { LAYOUT_NAMES } from "../../layout-names.constants";

import { calendarSearchSchema } from "./calendar-search.schemas";

const SKY = {
  skyfield: "off",
  "skyfield.altBottom": 5,
  "skyfield.bottom": "0d1533",
  "skyfield.boundaries": true,
  "skyfield.boundaryColor": "ff8800",
  "skyfield.boundaryOpacity": 0.3,
  "skyfield.boundaryWidth": 1.5,
  "skyfield.constellations": "zodiac,ursa_major",
  "skyfield.debug": true,
  "skyfield.ecliptic": true,
  "skyfield.eclipticColor": "ffb877",
  "skyfield.eclipticOpacity": 0.4,
  "skyfield.eclipticWidth": 1.5,
  "skyfield.lat": 51.5,
  "skyfield.lineColor": "ff8800",
  "skyfield.lineOpacity": 0.5,
  "skyfield.lines": false,
  "skyfield.lineWidth": 2,
  "skyfield.lon": -0.1,
  "skyfield.maxMag": 5,
  "skyfield.opacity": 0.4,
  "skyfield.pixelsPerSecond": 20,
  "skyfield.starScale": 1.5,
  "skyfield.top": "04060f",
  "skyfield.vFov": 30,
};

function isRead(search: Record<string, unknown>): boolean {
  return calendarSearchSchema.safeParse(search).success;
}

function read(search: Record<string, unknown>): Record<string, unknown> {
  return calendarSearchSchema.parse(search);
}

describe("calendar search schemas", () => {
  describe("the whole search", () => {
    it("reads nothing from an empty link", () => {
      expect(read({})).toStrictEqual({});
    });

    it("reads again what it read, so a written link round trips", () => {
      const search = {
        display: ["compare", "emojis", "all-day-expanded"],
        fold: ["group"],
        group: [["type"]],
        layout: "table",
        select: ["name", "events"],
        sort: [{ field: "name", order: "ASCENDING" }],
        ...SKY,
        filter: [dateRule("2026-03-01", "2026-04-30")],
      };
      const first = read(search);

      expect(read({ ...first })).toStrictEqual(first);
      expect(first).toMatchObject(search);
    });

    it.each([
      "shade",
      "clusters",
      "color",
      "hideEmpty",
      "limit",
      "layout.date",
      "sky",
      "sky.lat",
      "skyMagnitude",
      "skyfield.surfaceOpacity",
    ])("refuses the key %s, naming it", (key) => {
      expect(() => read({ [key]: 1 })).toThrow(key);
    });
  });

  describe("the query strips' keys", () => {
    it("reads a page from 1, and a size the pager offers", () => {
      expect(read({ page: 3, size: 250 })).toStrictEqual({
        page: 3,
        size: 250,
      });
    });

    it.each([0, -1, 1.5, "3", "x", null, [2]])(
      "refuses the page %j",
      (page) => {
        expect(isRead({ page })).toBe(false);
      },
    );

    it.each([0, 30, 101, "250", null])("refuses the size %j", (size) => {
      expect(isRead({ size })).toBe(false);
    });

    it.each(VIEWS)("reads the $name view on every layout", ({ search }) => {
      // As a link holds it: without what is undefined.
      const linked = Object.fromEntries(
        Object.entries(search).filter(([, value]) => value !== undefined),
      );

      expect(read(linked)).toStrictEqual(linked);

      for (const layout of LAYOUT_NAMES) {
        expect(read({ ...linked, layout })).toStrictEqual({
          ...linked,
          layout,
        });
      }
    });

    it("reads the sorts spelled as the API takes them, and refuses any other", () => {
      const sort = [{ field: "name", order: "ASCENDING" }];

      expect(read({ sort })["sort"]).toStrictEqual(sort);
      expect(() => read({ sort: [{ direction: "asc", key: "name" }] })).toThrow(
        "field",
      );
      expect(() => read({ sort: "name" })).toThrow("array");
    });

    it("reads the open groups as a list of at most 256 ids, and refuses any other", () => {
      const open = ["/0:Body", "/0:Body/1:Sign"];

      expect(read({ open })["open"]).toStrictEqual(open);

      for (const bad of ["/0:Body", [1], Array.from({ length: 257 }, String)]) {
        expect(isRead({ open: bad })).toBe(false);
      }
    });

    it("reads the selection as a list of names, and refuses any other", () => {
      const select = ["name", "sign", "total-duration"];

      expect(read({ select })["select"]).toStrictEqual(select);

      for (const bad of ["name", [], [1], [""]]) {
        expect(() => read({ select: bad })).toThrow("select");
      }
    });

    it.each([
      { group: [] },
      { group: [[]] },
      { group: [1] },
      { group: "type" },
      { group: [["a", 2]] },
      { group: [{ field: "type" }] },
      { group: Array.from({ length: 17 }, () => ["a"]) },
      { group: [Array.from({ length: 257 }, () => "a")] },
    ])("refuses the grouping $group", (search) => {
      expect(calendarSearchSchema.safeParse(search).success).toBe(false);
    });

    it("reads each level's slugs, at any depth, as the link names them", () => {
      const group = [["sign-aries"], ["sign-taurus"], ["a", "b"]];

      expect(read({ group })["group"]).toStrictEqual(group);
      expect(
        read({ group: Array.from({ length: 16 }, () => ["a"]) })["group"],
      ).toHaveLength(16);
    });

    it("refuses a period its layout does not offer", () => {
      const group = [["end-day"]];

      expect(
        calendarSearchSchema.safeParse({ group, layout: "calendar-month" })
          .success,
      ).toBe(false);
      expect(read({ group, layout: "table" })["group"]).toStrictEqual(group);
      // Only a layout the link names draws date groups.
      expect(isRead({ group })).toBe(false);
    });

    it("reads the folded strips as a list, and refuses any other", () => {
      const fold = ["select", "sort"];

      expect(read({ fold })["fold"]).toStrictEqual(fold);

      for (const bad of ["select,sort", ["nope"], 3]) {
        expect(isRead({ fold: bad })).toBe(false);
      }
    });
  });

  describe("a search that is no object", () => {
    it("is refused, not read as keys", () => {
      expect(calendarSearchSchema.safeParse("layout=table").success).toBe(
        false,
      );
      expect(calendarSearchSchema.safeParse(null).success).toBe(false);
    });
  });

  describe("the layout's keys", () => {
    it("reads the layout, and refuses what names none", () => {
      expect(read({ layout: "calendar-week" })["layout"]).toBe("calendar-week");

      for (const layout of ["month", "nope", "TABLE", 3]) {
        expect(isRead({ layout })).toBe(false);
      }
    });

    it("reads the display's names, an empty list turning everything off", () => {
      expect(read({ display: [] })["display"]).toStrictEqual([]);
      expect(
        read({ display: ["emojis", "all-day-contracted"] })["display"],
      ).toStrictEqual(["emojis", "all-day-contracted"]);
    });

    it.each([
      { display: "colors", name: "a lone name" },
      { display: ["glyphs"], name: "an unknown name" },
      { display: ["colors", "colors"], name: "a name twice" },
      {
        display: ["all-day-contracted", "all-day-expanded"],
        name: "both all-day states",
      },
    ])("rejects a display holding $name", ({ display }) => {
      expect(() => read({ display })).toThrow(/display/u);
    });
  });

  describe("the backdrop's keys", () => {
    it("reads each sky key as the type it has", () => {
      expect(read({ ...SKY })).toStrictEqual(SKY);
    });

    it.each([
      { "skyfield.lat": { nested: true } },
      { "skyfield.lat": "51.5" },
      { "skyfield.lat": 91 },
      { "skyfield.maxMag": "dim" },
      { "skyfield.lines": "false" },
      { "skyfield.top": "blue" },
      { "skyfield.focus": "mars" },
      { skyfield: "on" },
    ])("refuses %j", (search) => {
      expect(isRead(search)).toBe(false);
    });
  });

  describe("the filter", () => {
    it("reads each rule as written, so a written link round trips", () => {
      const filter = [
        dateRule("2026-03-01", "2026-04-30"),
        filterRule("body", "IS_NONE_OF", ["body-mars"]),
        filterRule("weekday", "IS_ANY_OF", ["0", "6"]),
        filterRule("hour", "NOT_BETWEEN", ["0", "23"]),
        filterRule("duration-minutes", "LT", ["1.5"]),
        filterRule("text", "NOT_CONTAINS", ["moon"]),
        filterRule("sign", "IS_ANY_OF", []),
      ];

      expect(read({ filter })["filter"]).toStrictEqual(filter);
      expect(read({ filter: [] })["filter"]).toStrictEqual([]);
    });

    it.each(["EQ", "NEQ", "GT", "LT", "GTE", "LTE"] as const)(
      "takes %s on the hour and the duration",
      (operator) => {
        const filter = [
          filterRule("hour", operator, ["5"]),
          filterRule("duration-minutes", operator, ["5"]),
        ];

        expect(read({ filter })["filter"]).toStrictEqual(filter);
      },
    );

    it("flips a negated any-of into none-of, and back", () => {
      const filter = [
        { ...filterRule("body", "IS_ANY_OF", ["a"]), negated: true },
        { ...filterRule("sign", "IS_NONE_OF", ["b"]), negated: true },
      ];

      expect(read({ filter })["filter"]).toStrictEqual([
        filterRule("body", "IS_NONE_OF", ["a"]),
        filterRule("sign", "IS_ANY_OF", ["b"]),
      ]);
    });

    it.each([
      { filter: { combinator: "and", type: "group" }, name: "the old tree" },
      {
        filter: [dateRule("2026-01-01"), dateRule("2026-02-01")],
        name: "two date rules",
      },
      {
        filter: [{ ...dateRule("2026-01-01"), negated: true }],
        name: "a negated date",
      },
      {
        filter: [dateRule("2026-02-01", "2026-01-01")],
        name: "a date backwards",
      },
      {
        filter: [filterRule("date", "BETWEEN", ["tomorrow", "2026-01-01"])],
        name: "a date that is no day",
      },
      { filter: [filterRule("hour", "EQ", ["25"])], name: "an hour past 24" },
      { filter: [filterRule("hour", "EQ", ["1.5"])], name: "a part hour" },
      { filter: [filterRule("hour", "EQ", ["24"])], name: "the hour 24" },
      {
        filter: [filterRule("hour", "BETWEEN", ["18", "24"])],
        name: "a range past 23",
      },
      {
        filter: [filterRule("hour", "GT", ["1e1"])],
        name: "an hour with an exponent",
      },
      {
        filter: [filterRule("hour", "EQ", [" "])],
        name: "a blank hour",
      },
      {
        filter: [filterRule("duration-minutes", "GT", ["0x10"])],
        name: "a hexadecimal duration",
      },
      {
        filter: [filterRule("duration-minutes", "GT", [" "])],
        name: "a blank duration",
      },
      {
        filter: [filterRule("text", "CONTAINS", ["  "])],
        name: "a blank text",
      },
      {
        filter: [
          filterRule(
            "body",
            "IS_ANY_OF",
            Array.from({ length: 257 }, (_, index) => String(index)),
          ),
        ],
        name: "257 values",
      },
      {
        filter: Array.from({ length: 257 }, (_, index) =>
          filterRule(`attribute${String(index)}`, "IS_ANY_OF", ["a"]),
        ),
        name: "257 rules",
      },
      {
        filter: [filterRule("duration-minutes", "GT", ["-1"])],
        name: "a negative duration",
      },
      {
        filter: [filterRule("weekday", "IS_ANY_OF", [7])],
        name: "a weekday 7",
      },
      {
        filter: [filterRule("body", "GT", ["1"])],
        name: "a comparison on an attribute",
      },
      {
        filter: [filterRule("hour", "BETWEEN", ["1"])],
        name: "a range with one end",
      },
      {
        filter: [{ ...filterRule("body", "IS_ANY_OF", []), path: ["body"] }],
        name: "an unknown key",
      },
    ])("refuses $name", ({ filter }) => {
      expect(calendarSearchSchema.safeParse({ filter }).success).toBe(false);
    });

    it.each(["this-week", "this-month", "this-year"])(
      "reads %s alone as a date rule",
      (period) => {
        const search = {
          filter: [filterRule("date", "BETWEEN", [period])],
          layout: "table",
        };

        expect(calendarSearchSchema.parse(search)).toStrictEqual(search);
      },
    );

    it.each([
      [["this-day"]],
      [["last-month"]],
      [["This-Month"]],
      [["this-month", "this-month"]],
      [["this-month", "2026-03-01"]],
      [["2026-03-01", "this-month"]],
      [["2026-03-01"]],
      [[]],
    ])("refuses %j as the days", (values) => {
      expect(
        calendarSearchSchema.safeParse({
          filter: [filterRule("date", "BETWEEN", values)],
        }).success,
      ).toBe(false);
    });

    it("refuses more than 366 days in a layout that draws them all", () => {
      const filter = [dateRule("2026-01-01", "2027-01-02")];

      for (const layout of ["table", "charts", "totals"]) {
        expect(calendarSearchSchema.safeParse({ filter, layout }).success).toBe(
          false,
        );
      }

      expect(
        calendarSearchSchema.safeParse({
          filter: [dateRule("2028-01-01", "2028-12-31")],
          layout: "table",
        }).success,
      ).toBe(true);
      expect(
        calendarSearchSchema.safeParse({ filter, layout: "timeline" }).success,
      ).toBe(true);
    });
  });

  describe("a negated rule, and text", () => {
    const read = (rule: Record<string, unknown>): unknown =>
      calendarSearchSchema.safeParse({ filter: [rule] }).data?.filter;

    it("reads a negated rule as its opposite", () => {
      expect(
        read({
          field: "body",
          negated: true,
          operator: "IS_ANY_OF",
          values: ["a"],
        }),
      ).toStrictEqual([filterRule("body", "IS_NONE_OF", ["a"])]);
    });

    it("refuses a second value of text", () => {
      expect(
        isRead({ filter: [filterRule("text", "CONTAINS", ["a", "b"])] }),
      ).toBe(false);
    });
  });
});
