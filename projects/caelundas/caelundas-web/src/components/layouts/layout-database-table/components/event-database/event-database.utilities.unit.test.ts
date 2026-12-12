import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventIndent } from "../../../../../hooks/layout-database-table/use-event-indent/use-event-indent";

import { areEventRowsEqual } from "./event-database.utilities";

import type { EventRowComparison } from "./event-database.types";

const { getEventIndent } = renderHook(() => useEventIndent()).result.current;

const AT = new Date("2026-03-04T10:00:00.000Z");
const RECORD = {
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id: "a",
  name: "A",
  note: "",
  start: AT,
  tags: [],
  timezone: "UTC",
};
const COLUMNS = [{ id: "name", kind: "name" as const, label: "Name" }];
const BASE: EventRowComparison = {
  columns: COLUMNS,
  row: { depth: 1, id: "g|a", kind: "event", position: 1, record: RECORD },
  timeZone: "UTC",
};

describe("event-database utilities", () => {
  describe(getEventIndent, () => {
    it("pads a half rem past the group's indent", () => {
      expect(getEventIndent(2)).toBe("3rem");
    });
  });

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
      expect(areEventRowsEqual(BASE, { ...BASE, columns: [...COLUMNS] })).toBe(
        false,
      );
      expect(
        areEventRowsEqual(BASE, { ...BASE, timeZone: "America/New_York" }),
      ).toBe(false);
    });
  });
});
