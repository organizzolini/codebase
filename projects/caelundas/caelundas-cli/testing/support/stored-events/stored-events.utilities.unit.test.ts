import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import { findStoredEvents } from "./stored-events.utilities";

import type { DataSource } from "typeorm";

describe("stored events utilities", () => {
  describe(findStoredEvents, () => {
    it("queries with the location and the range as text", async () => {
      expect.hasAssertions();

      const rows = [{ attributes: ["moon"], summary: "Full Moon" }];
      const query = vi.fn<DataSource["query"]>().mockResolvedValue(rows);
      const dataSource = { query } as unknown as DataSource;

      const found = await findStoredEvents(dataSource, {
        end: moment.utc("2026-07-02T00:00:00Z"),
        latitude: 40.7128,
        longitude: -74.006,
        start: moment.utc("2026-07-01T00:00:00Z"),
      });

      expect(found).toBe(rows);
      expect(query).toHaveBeenCalledWith(expect.any(String), [
        "40.712800",
        "-74.006000",
        "2026-07-02T00:00:00.000Z",
        "2026-07-01T00:00:00.000Z",
      ]);
    });
  });
});
