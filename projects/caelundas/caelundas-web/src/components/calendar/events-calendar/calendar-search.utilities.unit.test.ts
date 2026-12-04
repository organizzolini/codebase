import { describe, expect, it } from "vitest";

import {
  getCalendarReloadKey,
  readCalendarSearch,
  validateCalendarSearch,
} from "./calendar-search.utilities";

describe("calendar search", () => {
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

    it("keeps the metrics, comparison, all-day state and folded strips out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          fold: "select",
          "layout.ad": "c",
          "layout.compare": true,
          "select.metrics": ["SPANS"],
        }),
      ).toBe(getCalendarReloadKey({}));
    });
  });
});
