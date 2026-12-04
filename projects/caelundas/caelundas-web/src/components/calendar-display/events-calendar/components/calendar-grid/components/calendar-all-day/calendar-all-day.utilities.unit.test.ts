import { describe, expect, it } from "vitest";

import { parseAllDayMode, toAllDaySearch } from "./calendar-all-day.utilities";

describe("calendar-all-day utilities", () => {
  describe(parseAllDayMode, () => {
    it("reads the ends and leaves the groups as the default", () => {
      expect(parseAllDayMode("c")).toBe("contracted");
      expect(parseAllDayMode("e")).toBe("expanded");
      expect(parseAllDayMode("x")).toBeUndefined();
    });
  });

  describe(toAllDaySearch, () => {
    it("writes the ends and nothing for the default", () => {
      expect(toAllDaySearch("contracted")).toBe("c");
      expect(toAllDaySearch("expanded")).toBe("e");
      expect(toAllDaySearch("grouped")).toBeUndefined();
    });
  });
});
