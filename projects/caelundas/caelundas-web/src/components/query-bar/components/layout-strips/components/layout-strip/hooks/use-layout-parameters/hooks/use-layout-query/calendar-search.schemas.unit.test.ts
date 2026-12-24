import { describe, expect, it } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../../../../../testing/event-filters";

import {
  calendarSearchSchema,
  layoutSearchSchema,
  pageSearchSchema,
  parseFoldedStrips,
  toFoldSearch,
} from "./calendar-search.schemas";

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

function read(search: Record<string, unknown>): Record<string, unknown> {
  return calendarSearchSchema.parse(search);
}

describe("calendar search schemas", () => {
  describe(parseFoldedStrips, () => {
    it("reads a comma-separated list in the strips' order", () => {
      expect(parseFoldedStrips("sort,select")).toStrictEqual([
        "select",
        "sort",
      ]);
    });

    it("ignores unknown names, repeats and anything that is not text", () => {
      expect(parseFoldedStrips("group,nope,group")).toStrictEqual(["group"]);
      expect(parseFoldedStrips(["group"])).toStrictEqual([]);
      expect(parseFoldedStrips(undefined)).toStrictEqual([]);
    });
  });

  describe(toFoldSearch, () => {
    it("joins the strips, and drops the parameter when none are folded", () => {
      expect(toFoldSearch(["select", "group"])).toBe("select,group");
      expect(toFoldSearch([])).toBeUndefined();
    });
  });

  describe("the whole search", () => {
    it("reads nothing from an empty link", () => {
      expect(read({})).toStrictEqual({});
    });

    it("reads again what it read, so a written link round trips", () => {
      const search = {
        display: ["compare", "emojis", "all-day-expanded"],
        fold: "group",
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

    it("ignores the keys it does not know, the retired ones of an old link included", () => {
      expect(
        read({
          clusters: true,
          color: { field: "type" },
          hideEmpty: true,
          "skyfield.surfaceOpacity": 0.7,
        }),
      ).toStrictEqual({});
    });
  });

  describe("the query strips' keys", () => {
    it("reads the page and its limit as whole numbers of at least one, from a number or its text", () => {
      expect(read({ limit: 250, page: "3" })).toMatchObject({
        limit: 250,
        page: 3,
      });

      for (const bad of [0, -1, 1.5, "x", null, [2]]) {
        expect(read({ limit: bad, page: bad })).toStrictEqual({
          limit: undefined,
          page: undefined,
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

    it("reads the open groups as a list of ids, or as one, and none when there are none", () => {
      expect(read({ open: ["/0:Body", "/0:Body/1:Sign"] })).toMatchObject({
        open: ["/0:Body", "/0:Body/1:Sign"],
      });
      expect(read({ open: "/0:Body" })).toMatchObject({ open: ["/0:Body"] });
      expect(read({ open: [] })["open"]).toBeUndefined();
      expect(read({ open: [1] })["open"]).toBeUndefined();
    });

    it("keeps at most 256 open ids from an over-long link, the shallowest first, and never fails the page", () => {
      const deeper = Array.from(
        { length: 100 },
        (_, n) => `/0:top${String(n)}/1:sub`,
      );
      const tops = Array.from({ length: 200 }, (_, n) => `/0:top${String(n)}`);
      const { open } = read({ open: [...deeper, ...tops] }) as {
        open: string[];
      };

      expect(open).toHaveLength(256);
      expect(open.filter((id) => id.includes("/1:"))).toHaveLength(56);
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
      const group = [["sign_zodiac_aries"], ["sign_zodiac_taurus"], ["a", "b"]];

      expect(read({ group })["group"]).toStrictEqual(group);
      expect(
        read({ group: Array.from({ length: 16 }, () => ["a"]) })["group"],
      ).toHaveLength(16);
    });

    it("refuses a period its layout does not offer", () => {
      const group = [["during_day"]];

      expect(
        calendarSearchSchema.safeParse({ group, layout: "calendar-month" })
          .success,
      ).toBe(false);
      expect(read({ group, layout: "table" })["group"]).toStrictEqual(group);
      expect(read({ group })["group"]).toStrictEqual(group);
    });

    it("reads the folded strips in the strips' order, ignoring what it does not know", () => {
      expect(read({ fold: "sort,select" })["fold"]).toBe("select,sort");
      expect(read({ fold: "group,nope" })["fold"]).toBe("group");
      expect(read({ fold: "nope" })["fold"]).toBeUndefined();
      expect(read({ fold: 3 })["fold"]).toBeUndefined();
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

  describe("an old link's capitals", () => {
    it("reads a layout name in capitals as its lowercase", () => {
      expect(read({ layout: "TABLE" })["layout"]).toBe("table");
    });
  });

  describe("the layout's keys", () => {
    it("reads the layout, and forgets what names none", () => {
      expect(read({ layout: "calendar-week" })["layout"]).toBe("calendar-week");
      expect(read({ layout: "month" })["layout"]).toBeUndefined();
      expect(read({ layout: "nope" })["layout"]).toBeUndefined();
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

    it("is the layout's keys alone through the layout schema", () => {
      expect(
        layoutSearchSchema.parse({ layout: "calendar-week", page: 2, ...SKY }),
      ).toMatchObject({ layout: "calendar-week" });
      expect(
        layoutSearchSchema.parse({ layout: "calendar-week", page: 2, ...SKY }),
      ).not.toHaveProperty("page");
    });
  });

  describe("the backdrop's keys", () => {
    it("passes the sky keys through untouched, for the backdrop to read", () => {
      expect(read({ ...SKY, layout: "calendar-month" })).toMatchObject({
        ...SKY,
        layout: "calendar-month",
      });
    });

    it("forgets a value that is no number, boolean or text", () => {
      expect(
        read({ "skyfield.lat": { nested: true } })["skyfield.lat"],
      ).toBeUndefined();
    });

    it("reads the old sky keys as skyfield keys, and writes only the new", () => {
      expect(
        read({ sky: "off", "sky.lat": 10, "sky.opacity": 1 }),
      ).toStrictEqual({
        skyfield: "off",
        "skyfield.lat": 10,
        "skyfield.opacity": 1,
      });
    });

    it("prefers a skyfield key to the sky key it replaces", () => {
      expect(
        read({ "sky.lat": 10, "sky.lon": 20, "skyfield.lat": 30 }),
      ).toStrictEqual({ "skyfield.lat": 30, "skyfield.lon": 20 });
    });

    it("leaves them out of the page's schema, so a sky change does not render the page again", () => {
      expect(pageSearchSchema.parse({ "skyfield.lat": 10 })).toStrictEqual({});
    });
  });

  describe("the filter", () => {
    it("reads each rule as written, so a written link round trips", () => {
      const filter = [
        dateRule("2026-03-01", "2026-04-30"),
        filterRule("body", "IS_NONE_OF", ["body_planet_mars"]),
        filterRule("weekday", "IS_ANY_OF", ["0", "6"]),
        filterRule("hour", "NOT_BETWEEN", ["0", "24"]),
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
        name: "a comparison on a tag",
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
});
