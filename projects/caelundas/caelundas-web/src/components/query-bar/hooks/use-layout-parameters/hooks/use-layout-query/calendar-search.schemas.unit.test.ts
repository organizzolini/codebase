import { describe, expect, it } from "vitest";

import {
  dateRule,
  excludingRule,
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
        filtering: { rules: [dateRule("2026-03-01", "2026-04-30")] },
        folded: ["group"],
        grouping: { levels: ["type"] },
        layout: "table",
        pagination: { page: 2, size: 250 },
        selecting: { attributes: ["name"], metrics: ["events"] },
        sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
        ...SKY,
      };
      const first = read(search);

      expect(read({ ...first })).toStrictEqual(first);
      expect(first).toMatchObject(search);
    });

    it.each([
      "shade",
      "filter",
      "group",
      "sort",
      "select",
      "page",
      "size",
      "fold",
      "viewing",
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
      const pagination = { page: 3, size: 250 };

      expect(read({ pagination })).toStrictEqual({ pagination });
    });

    it.each([0, -1, 1.5, "3", "x", null, [2]])(
      "refuses the page %j",
      (page) => {
        expect(isRead({ pagination: { page, size: 100 } })).toBe(false);
      },
    );

    it.each([0, 30, 101, "250", null])("refuses the size %j", (size) => {
      expect(isRead({ pagination: { page: 1, size } })).toBe(false);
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
      const sorting = { levels: [{ field: "name", order: "ASCENDING" }] };

      expect(read({ sorting })["sorting"]).toStrictEqual(sorting);
      expect(() =>
        read({ sorting: { levels: [{ direction: "asc", key: "name" }] } }),
      ).toThrow("field");
      expect(() => read({ sorting: { levels: "name" } })).toThrow("array");
    });

    it("reads the open groups as a list of at most 256 ids, and refuses any other", () => {
      const open = ["/0:Body", "/0:Body/1:Sign"];

      expect(read({ open })["open"]).toStrictEqual(open);

      for (const bad of ["/0:Body", [1], Array.from({ length: 257 }, String)]) {
        expect(isRead({ open: bad })).toBe(false);
      }
    });

    it("reads the selection, its columns and attributes apart from its metrics", () => {
      const selecting = {
        attributes: ["name", "sign"],
        metrics: ["total-duration"],
      };

      expect(read({ selecting })["selecting"]).toStrictEqual(selecting);

      for (const bad of [
        ["name"],
        { attributes: [] },
        { attributes: [1] },
        { attributes: [""] },
        { attributes: [], metrics: [] },
      ]) {
        expect(() => read({ selecting: bad })).toThrow("selecting");
      }
    });

    it.each([
      { grouping: [["type"]] },
      { grouping: { levels: [] } },
      { grouping: { levels: [1] } },
      { grouping: { levels: "type" } },
      { grouping: { levels: ["type"], lists: [] } },
      { grouping: { filters: ["type"], levels: ["type"] } },
      { grouping: { filters: [], levels: ["type"] } },
      {
        grouping: {
          levels: Array.from({ length: 17 }, (_, index) => String(index)),
        },
      },
      {
        grouping: {
          filters: Array.from({ length: 257 }, (_, index) => `a/${index}`),
          levels: ["a"],
        },
      },
    ])("refuses the grouping $grouping", (search) => {
      expect(calendarSearchSchema.safeParse(search).success).toBe(false);
    });

    it("reads one slug a level, and the headings chosen of them", () => {
      const grouping = {
        filters: ["sign/sign-aries", "sign/sign-taurus"],
        levels: ["sign", "body"],
      };

      expect(read({ grouping })["grouping"]).toStrictEqual(grouping);
      expect(
        isRead({
          grouping: {
            levels: Array.from({ length: 16 }, (_, index) => String(index)),
          },
        }),
      ).toBe(true);
    });

    it.each([
      {
        grouping: { filters: ["sign/sign-aries"], levels: ["body"] },
        message: "A grouping's filters must belong to its levels.",
      },
      {
        grouping: { levels: ["body", "body"] },
        message: "Each group level names one attribute of its own.",
      },
    ])("refuses a grouping: $message", ({ grouping, message }) => {
      expect(() => read({ grouping })).toThrow(message);
    });

    it("refuses a period its layout does not offer", () => {
      const grouping = { levels: ["end-day"] };

      expect(
        calendarSearchSchema.safeParse({ grouping, layout: "calendar-month" })
          .success,
      ).toBe(false);
      expect(read({ grouping, layout: "table" })["grouping"]).toStrictEqual(
        grouping,
      );
      // Only a layout the link names draws date groups.
      expect(isRead({ grouping })).toBe(false);
    });

    it("reads the folded strips as a list, and refuses any other", () => {
      const folded = ["select", "sort"];

      expect(read({ folded })["folded"]).toStrictEqual(folded);

      for (const bad of ["select,sort", ["nope"], 3]) {
        expect(isRead({ folded: bad })).toBe(false);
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
    function readRules(rules: readonly unknown[]): unknown {
      return calendarSearchSchema.parse({ filtering: { rules } }).filtering
        ?.rules;
    }

    it("reads each rule as written, so a written link round trips", () => {
      const rules = [
        dateRule("2026-03-01", "2026-04-30"),
        excludingRule("body", "IS", ["body-mars"]),
        filterRule("weekday", "IS", ["0", "6"]),
        filterRule("hour", "NOT_BETWEEN", ["0", "23"]),
        filterRule("duration-minutes", "LT", ["1.5"]),
        excludingRule("text", "CONTAINS", ["moon"]),
        filterRule("sign", "IS", []),
      ];

      expect(readRules(rules)).toStrictEqual(rules);
      expect(readRules([])).toStrictEqual([]);
    });

    it("keeps rules that share an either, and a plain one outside them", () => {
      const rules = [
        { ...filterRule("body", "IS", ["body-mars"]), either: "or-1" },
        { ...filterRule("body", "IS", ["body-venus"]), either: "or-1" },
        filterRule("text", "CONTAINS", ["ingress"]),
      ];

      expect(readRules(rules)).toStrictEqual(rules);
    });

    it("refuses an either on the date rule, naming it", () => {
      const rules = [{ ...dateRule("2026-03-01"), either: "or-1" }];

      expect(() => readRules(rules)).toThrow("date is never an alternative.");
    });

    it("leaves unsaid that a rule is not negated", () => {
      const rule = filterRule("body", "IS", ["a"]);

      expect(readRules([{ ...rule, negated: false }])).toStrictEqual([rule]);
    });

    it.each(["EQ", "NEQ", "GT", "LT", "GTE", "LTE"] as const)(
      "takes %s on the hour and the duration",
      (operator) => {
        const rules = [
          filterRule("hour", operator, ["5"]),
          filterRule("duration-minutes", operator, ["5"]),
        ];

        expect(readRules(rules)).toStrictEqual(rules);
      },
    );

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
            "IS",
            Array.from({ length: 257 }, (_, index) => String(index)),
          ),
        ],
        name: "257 values",
      },
      {
        filter: Array.from({ length: 257 }, (_, index) =>
          filterRule(`attribute${String(index)}`, "IS", ["a"]),
        ),
        name: "257 rules",
      },
      {
        filter: [filterRule("duration-minutes", "GT", ["-1"])],
        name: "a negative duration",
      },
      {
        filter: [filterRule("weekday", "IS", [7])],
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
        filter: [{ ...filterRule("body", "IS", []), path: ["body"] }],
        name: "an unknown key",
      },
    ])("refuses $name", ({ filter }) => {
      const filtering = Array.isArray(filter) ? { rules: filter } : filter;

      expect(calendarSearchSchema.safeParse({ filtering }).success).toBe(false);
    });

    it.each(["this-week", "this-month", "this-year"])(
      "reads %s alone as a date rule",
      (period) => {
        const search = {
          filtering: { rules: [filterRule("date", "BETWEEN", [period])] },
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
          filtering: { rules: [filterRule("date", "BETWEEN", values)] },
        }).success,
      ).toBe(false);
    });

    it("refuses more than 366 days in a layout that draws them all", () => {
      const filtering = { rules: [dateRule("2026-01-01", "2027-01-02")] };

      for (const layout of ["table", "charts", "totals"]) {
        expect(
          calendarSearchSchema.safeParse({ filtering, layout }).success,
        ).toBe(false);
      }

      expect(
        calendarSearchSchema.safeParse({
          filtering: { rules: [dateRule("2028-01-01", "2028-12-31")] },
          layout: "table",
        }).success,
      ).toBe(true);
      expect(
        calendarSearchSchema.safeParse({ filtering, layout: "timeline" })
          .success,
      ).toBe(true);
    });
  });

  describe("a negated rule, and text", () => {
    it.each([
      ["body", "IS_ANY_OF", ["a"]],
      ["body", "IS_NONE_OF", ["a"]],
      ["body", "CONTAINS", ["a"]],
      ["text", "NOT_CONTAINS", ["a"]],
      ["text", "IS", ["a"]],
    ])("refuses %s spelled %s, naming the rule", (field, operator, values) => {
      expect(
        isRead({ filtering: { rules: [{ field, operator, values }] } }),
      ).toBe(false);
    });

    it("refuses a negated count", () => {
      expect(() =>
        read({ filtering: { rules: [excludingRule("hour", "EQ", ["5"])] } }),
      ).toThrow("hour is never negated.");
    });

    it("refuses a second value of text", () => {
      expect(
        isRead({
          filtering: {
            rules: [filterRule("text", "CONTAINS", ["a", "b"])],
          },
        }),
      ).toBe(false);
    });
  });
});
