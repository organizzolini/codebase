import { describe, expect, it } from "vitest";

import {
  mergeLayoutSearch,
  readLayoutParameters,
} from "./use-layout-params.utilities";

describe("use-layout-params utilities", () => {
  describe(readLayoutParameters, () => {
    it("reads nothing from an empty link, the all-day groups standing for none", () => {
      expect(readLayoutParameters({})).toStrictEqual({
        layout: undefined,
        "layout.ad": undefined,
        "layout.colors": undefined,
        "layout.compare": undefined,
        "layout.date": undefined,
        "layout.days": undefined,
        "layout.scale": undefined,
        "layout.symbols": undefined,
      });
    });

    it("reads the layout and the timeline's scale, and forgets what names none", () => {
      expect(readLayoutParameters({ layout: "week" }).layout).toBe("week");
      expect(readLayoutParameters({ layout: "agenda" }).layout).toBe("table");
      expect(readLayoutParameters({ layout: "nope" }).layout).toBeUndefined();
      expect(
        readLayoutParameters({ "layout.scale": "year" })["layout.scale"],
      ).toBe("year");
      expect(
        readLayoutParameters({ "layout.scale": "eon" })["layout.scale"],
      ).toBeUndefined();
    });

    it("reads the day as a date, and forgets anything else", () => {
      expect(
        readLayoutParameters({ "layout.date": "2026-03-01" })["layout.date"],
      ).toBe("2026-03-01");
      expect(
        readLayoutParameters({ "layout.date": "tomorrow" })["layout.date"],
      ).toBeUndefined();
    });

    it("reads the table's days within its limit, and forgets the rest", () => {
      expect(readLayoutParameters({ "layout.days": 90 })["layout.days"]).toBe(
        90,
      );
      expect(
        readLayoutParameters({ "layout.days": 100_000 })["layout.days"],
      ).toBeUndefined();
      expect(
        readLayoutParameters({ "layout.days": 0 })["layout.days"],
      ).toBeUndefined();
    });

    it("reads colors turned off, and leaves them on for anything else", () => {
      expect(
        readLayoutParameters({ "layout.colors": false })["layout.colors"],
      ).toBe(false);
      expect(
        readLayoutParameters({ "layout.colors": "false" })["layout.colors"],
      ).toBe(false);

      for (const colors of [undefined, true, "true", 0, null, "off"]) {
        expect(
          readLayoutParameters({ "layout.colors": colors })["layout.colors"],
        ).toBeUndefined();
      }
    });

    it("reads the comparison turned on, and leaves it off for anything else", () => {
      expect(
        readLayoutParameters({ "layout.compare": true })["layout.compare"],
      ).toBe(true);
      expect(
        readLayoutParameters({ "layout.compare": "true" })["layout.compare"],
      ).toBe(true);

      for (const compare of [undefined, false, "false", 1, null, "yes"]) {
        expect(
          readLayoutParameters({ "layout.compare": compare })["layout.compare"],
        ).toBeUndefined();
      }
    });

    it("reads the all-day state as c or e", () => {
      expect(readLayoutParameters({ "layout.ad": "c" })["layout.ad"]).toBe("c");
      expect(readLayoutParameters({ "layout.ad": "e" })["layout.ad"]).toBe("e");
      expect(
        readLayoutParameters({ "layout.ad": "x" })["layout.ad"],
      ).toBeUndefined();
    });

    it("reads the symbols as emojis, or as icons when absent", () => {
      expect(
        readLayoutParameters({ "layout.symbols": "emojis" })["layout.symbols"],
      ).toBe("emojis");
      expect(
        readLayoutParameters({ "layout.symbols": "other" })["layout.symbols"],
      ).toBeUndefined();
    });

    it("reads again what it read, so a written link round trips", () => {
      const search = {
        layout: "table",
        "layout.ad": "e",
        "layout.colors": false,
        "layout.compare": true,
        "layout.date": "2026-03-01",
        "layout.days": 60,
        "layout.scale": "week",
        "layout.symbols": "emojis",
      };
      const read = readLayoutParameters(search);

      expect(readLayoutParameters({ ...read })).toStrictEqual(read);
      expect(read).toMatchObject(search);
    });
  });

  describe(mergeLayoutSearch, () => {
    it("writes the change over the link as it was", () => {
      expect(
        mergeLayoutSearch({ layout: "week", page: undefined })({
          layout: "month",
          "layout.days": 7,
          page: 3,
        }),
      ).toStrictEqual({ layout: "week", "layout.days": 7, page: undefined });
    });
  });
});
