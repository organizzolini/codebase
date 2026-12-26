import { describe, expect, it } from "vitest";

import { areEventRowsEqual } from "./event-database.utilities";

import type { EventRowComparison } from "./event-database.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const RECORD = {
  attributes: [],
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id: "a",
  name: "A",
  note: "",
  start: AT,
  timezone: "UTC",
};
const COLUMN = { id: "name", kind: "name" as const, label: "Name" };
const BASE: EventRowComparison = {
  column: COLUMN,
  row: { depth: 1, id: "g|a", kind: "event", position: 1, record: RECORD },
  timeZone: "UTC",
};

describe("event-database utilities", () => {
  describe(areEventRowsEqual, () => {
    it("treats a rebuilt row of the same event and depth as the same", () => {
      expect(areEventRowsEqual(BASE, { ...BASE, row: { ...BASE.row } })).toBe(
        true,
      );
    });

    it("tells apart another event, depth, column set, or zone", () => {
      expect(
        areEventRowsEqual(BASE, {
          ...BASE,
          row: { ...BASE.row, record: { ...RECORD } },
        }),
      ).toBe(false);
      expect(
        areEventRowsEqual(BASE, { ...BASE, row: { ...BASE.row, depth: 2 } }),
      ).toBe(false);
      expect(
        areEventRowsEqual(BASE, { ...BASE, row: { ...BASE.row, position: 2 } }),
      ).toBe(false);
      expect(areEventRowsEqual(BASE, { ...BASE, column: { ...COLUMN } })).toBe(
        false,
      );
      expect(
        areEventRowsEqual(BASE, { ...BASE, timeZone: "America/New_York" }),
      ).toBe(false);
    });
  });
});
