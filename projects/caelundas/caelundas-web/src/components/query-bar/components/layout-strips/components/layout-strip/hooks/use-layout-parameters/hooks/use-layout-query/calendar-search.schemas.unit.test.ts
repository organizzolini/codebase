import { describe, expect, it } from "vitest";

import {
  calendarSearchSchema,
  layoutSearchSchema,
  normalizeEventFilter,
  pageSearchSchema,
  parseFoldedStrips,
  toFoldSearch,
  toSortLevels,
  toUrlSorts,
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
        filter: { combinator: "and", id: "f", rules: [], type: "group" },
        fold: "group",
        group: [{ field: "tag:type" }],
        layout: "table",
        "layout.ad": "e",
        "layout.colors": false,
        "layout.compare": true,
        "layout.date": "2026-03-01",
        "layout.end": "2026-04-30",
        "layout.scale": "week",
        "layout.symbols": "emojis",
        "select.columns": ["name"],
        "select.metrics": ["events"],
        sort: [{ direction: "asc", key: "name" }],
        ...SKY,
      };
      const first = read(search);

      expect(read({ ...first })).toStrictEqual(first);
      expect(first).toMatchObject(search);
    });

    it("ignores the keys it does not know, the retired ones of an old link included", () => {
      expect(
        read({
          clusters: true,
          color: { field: "tag:type" },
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

    it("reads the sorts as a list, or as the one an older link holds, and forgets the rest", () => {
      const sort = { direction: "asc", key: "name" };

      expect(read({ sort: [sort] })["sort"]).toStrictEqual([sort]);
      expect(read({ sort })["sort"]).toStrictEqual([sort]);
      expect(read({ sort: [] })["sort"]).toBeUndefined();
      expect(read({ sort: "name" })["sort"]).toBeUndefined();
    });

    it("reads a saved link's sort by first as a sort by start", () => {
      expect(
        read({ sort: [{ direction: "desc", key: "first" }] })["sort"],
      ).toStrictEqual([{ direction: "desc", key: "start" }]);
    });

    it("reads a sort by a metric, an old name as its slug, and forgets a metric that is no slug", () => {
      expect(
        read({
          sort: [{ direction: "desc", key: "metric", metric: "SPANS" }],
        })["sort"],
      ).toStrictEqual([
        { direction: "desc", key: "metric", metric: "progressive-events" },
      ]);
      expect(
        read({ sort: [{ direction: "asc", key: "metric", metric: 3 }] })[
          "sort"
        ],
      ).toMatchObject([{ direction: "asc", key: "metric" }]);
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

    it("reads the table's columns as a list or as one, and none when there are none", () => {
      expect(read({ "select.columns": ["name", "start"] })).toMatchObject({
        "select.columns": ["name", "start"],
      });
      expect(read({ "select.columns": "name" })).toMatchObject({
        "select.columns": ["name"],
      });
      expect(read({ "select.columns": [] })["select.columns"]).toBeUndefined();
      expect(read({ "select.columns": [1] })["select.columns"]).toBeUndefined();
    });

    it("reads the metrics as a list or one slug, an old name as its slug, dropping what is no slug", () => {
      expect(
        read({ "select.metrics": ["progressive-events", "STALE", "events"] }),
      ).toMatchObject({ "select.metrics": ["progressive-events", "events"] });
      expect(
        read({ "select.metrics": "TOTAL_DURATION_MINUTES" }),
      ).toMatchObject({ "select.metrics": ["duration"] });
      expect(read({ "select.metrics": [] })["select.metrics"]).toBeUndefined();
    });

    it("reads an empty or unparsable grouping as none", () => {
      expect(read({ group: [] })["group"]).toBeUndefined();
      expect(read({ group: [1] })["group"]).toBeUndefined();
      expect(read({ group: "type" })["group"]).toBeUndefined();
    });

    it("keeps the first three levels of a grouping, the most the strip nests", () => {
      const levels = ["a", "b", "c", "d", "e"].map((field) => ({
        field: `tag:${field}`,
      }));

      expect(read({ group: levels })["group"]).toStrictEqual(
        levels.slice(0, 3),
      );
    });

    it("reads the tags a grouping level picks, and forgets what is not a list of ids", () => {
      expect(
        read({
          group: [
            { field: "tag:type", tags: ["a", "b"] },
            { field: "tag:planet", tags: [1, 2] },
          ],
        })["group"],
      ).toMatchObject([
        { field: "tag:type", tags: ["a", "b"] },
        { field: "tag:planet" },
      ]);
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

    it("reads a timeline scale in capitals as its lowercase", () => {
      expect(read({ "layout.scale": "WEEK" })["layout.scale"]).toBe("week");
    });

    it("reads a sort direction in capitals as its lowercase", () => {
      expect(
        read({ sort: [{ direction: "DESC", key: "name" }] })["sort"],
      ).toStrictEqual([{ direction: "desc", key: "name" }]);
    });

    it("reads a sort key in capitals as its lowercase", () => {
      expect(
        read({ sort: [{ direction: "asc", key: "START" }] })["sort"],
      ).toStrictEqual([{ direction: "asc", key: "start" }]);
    });

    it("reads a base column in capitals as its lowercase id, and keeps a tag's id as written", () => {
      expect(
        read({ "select.columns": ["NAME", "START", "tag:Body"] })[
          "select.columns"
        ],
      ).toStrictEqual(["name", "start", "tag:Body"]);
    });

    it("reads a filter's operator and combinator in capitals as their lowercase", () => {
      const filter = {
        combinator: "AND",
        id: "root",
        rules: [
          {
            id: "rule",
            operator: "IS_ANY_OF",
            path: ["tag:sign"],
            type: "rule",
            value: ["aries"],
          },
        ],
        type: "group",
      };
      const read_ = read({ filter })["filter"] as {
        combinator: string;
        rules: { operator: string }[];
      };

      expect(read_.combinator).toBe("and");
      expect(read_.rules[0]?.operator).toBe("is_any_of");
    });
  });

  describe("the layout's keys", () => {
    it("reads the layout and the timeline's scale, and forgets what names none", () => {
      expect(read({ layout: "calendar-week" })["layout"]).toBe("calendar-week");
      expect(read({ layout: "month" })["layout"]).toBeUndefined();
      expect(read({ layout: "nope" })["layout"]).toBeUndefined();
      expect(read({ "layout.scale": "year" })["layout.scale"]).toBe("year");
      expect(read({ "layout.scale": "eon" })["layout.scale"]).toBeUndefined();
    });

    it("reads the day and the last day as dates, and forgets anything else", () => {
      expect(read({ "layout.date": "2026-03-01" })["layout.date"]).toBe(
        "2026-03-01",
      );
      expect(
        read({ "layout.date": "tomorrow" })["layout.date"],
      ).toBeUndefined();
      expect(read({ "layout.end": "2026-03-31" })["layout.end"]).toBe(
        "2026-03-31",
      );
      expect(read({ "layout.end": 30 })["layout.end"]).toBeUndefined();
    });

    it("reads colors turned off, and leaves them on for anything else", () => {
      expect(read({ "layout.colors": false })["layout.colors"]).toBe(false);
      expect(read({ "layout.colors": "false" })["layout.colors"]).toBe(false);

      for (const colors of [undefined, true, "true", 0, null, "off"]) {
        expect(
          read({ "layout.colors": colors })["layout.colors"],
        ).toBeUndefined();
      }
    });

    it("reads the comparison turned on, and leaves it off for anything else", () => {
      expect(read({ "layout.compare": true })["layout.compare"]).toBe(true);
      expect(read({ "layout.compare": "true" })["layout.compare"]).toBe(true);

      for (const compare of [undefined, false, "false", 1, null, "yes"]) {
        expect(
          read({ "layout.compare": compare })["layout.compare"],
        ).toBeUndefined();
      }
    });

    it("reads the all-day state as c or e, the groups standing for none", () => {
      expect(read({ "layout.ad": "c" })["layout.ad"]).toBe("c");
      expect(read({ "layout.ad": "e" })["layout.ad"]).toBe("e");
      expect(read({ "layout.ad": "x" })["layout.ad"]).toBeUndefined();
    });

    it("reads the symbols as emojis, or as icons when absent", () => {
      expect(read({ "layout.symbols": "emojis" })["layout.symbols"]).toBe(
        "emojis",
      );
      expect(
        read({ "layout.symbols": "other" })["layout.symbols"],
      ).toBeUndefined();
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

  describe("sort mapping", () => {
    const sorts = [
      { direction: "asc", key: "name" },
      { direction: "desc", key: "tag", tag: "tag:body" },
      { direction: "asc", key: "metric", metric: "events" },
    ] as const;

    it("writes each link sort as one level of the API's input, in order", () => {
      expect(toSortLevels(sorts)).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "tag:body" },
        { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
      ]);
      expect(toSortLevels(undefined)).toStrictEqual([]);
    });

    it("reads levels back as the link's sorts, the inverse of toSortLevels", () => {
      expect(toUrlSorts(toSortLevels(sorts))).toStrictEqual(sorts);
    });

    it("keeps none as none, and a missing direction ascending", () => {
      expect(toUrlSorts(undefined)).toBeUndefined();
      expect(toUrlSorts([{ sortKey: "NAME" }])).toStrictEqual([
        { direction: "asc", key: "name" },
      ]);
    });
  });

  describe("event filter tree utilities", () => {
    describe(normalizeEventFilter, () => {
      it("writes keys in one fixed order and drops an unset negated", () => {
        const normalized = normalizeEventFilter({
          combinator: "and",
          id: "root",
          rules: [
            {
              id: "a",
              negated: undefined,
              operator: "is",
              path: ["text"],
              type: "rule",
              value: ["moon"],
            },
          ],
          type: "group",
        });

        expect(JSON.stringify(normalized)).toBe(
          '{"combinator":"and","id":"root","rules":[{"id":"a","operator":"is","path":["text"],"type":"rule","value":["moon"]}],"type":"group"}',
        );
      });

      it("keeps a set negated and normalizes nested groups", () => {
        const normalized = normalizeEventFilter({
          combinator: "or",
          id: "root",
          rules: [
            {
              combinator: "and",
              id: "inner",
              rules: [
                {
                  id: "b",
                  negated: true,
                  operator: "is",
                  path: ["text"],
                  type: "rule",
                  value: ["sun"],
                },
              ],
              type: "group",
            },
          ],
          type: "group",
        });

        expect(normalized.rules).toStrictEqual([
          {
            combinator: "and",
            id: "inner",
            rules: [
              {
                id: "b",
                negated: true,
                operator: "is",
                path: ["text"],
                type: "rule",
                value: ["sun"],
              },
            ],
            type: "group",
          },
        ]);
      });
    });
  });
});
