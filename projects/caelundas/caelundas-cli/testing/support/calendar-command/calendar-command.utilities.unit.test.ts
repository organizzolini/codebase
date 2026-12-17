import { describe, expect, it } from "vitest";

import { detectable } from "./calendar-command.utilities";

describe("calendar command utilities", () => {
  describe(detectable, () => {
    it("ends where it starts unless given an end", () => {
      const event = detectable("Full Moon", "2026-07-01T00:00:00Z");

      expect(event.end.toISOString()).toBe(event.start.toISOString());
      expect(event.summary).toBe("Full Moon");
    });

    it("takes the given end", () => {
      const event = detectable(
        "Retrograde",
        "2026-07-01T00:00:00Z",
        "2026-07-03T00:00:00Z",
      );

      expect(event.end.toISOString()).toBe("2026-07-03T00:00:00.000Z");
    });
  });
});
