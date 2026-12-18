import { describe, expect, it } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";

import {
  askMetricCatalog,
  forgetMetricCatalog,
  readMetricCatalog,
} from "./use-catalog-status.utilities";

describe("use-catalog-status utilities", () => {
  describe(askMetricCatalog, () => {
    it("reads the API's catalog once, and keeps the answer", async () => {
      serveCalendarApi();

      const catalog = await askMetricCatalog();

      await expect(askMetricCatalog()).resolves.toBe(catalog);
      expect(readServedApi().requests.catalog).toBe(1);
    });
  });

  describe(readMetricCatalog, () => {
    it("asks the API once, then answers from memory", async () => {
      serveCalendarApi();

      const first = await readMetricCatalog();
      const second = await readMetricCatalog();

      expect(second).toStrictEqual(first);
      expect(first.metrics).toHaveLength(18);
      expect(readServedApi().requests.catalog).toBe(1);
    });

    it("asks again after it was forgotten, and after a failed read", async () => {
      const api = serveCalendarApi({ catalogError: "The catalog is down" });

      await expect(readMetricCatalog()).rejects.toThrow("The catalog is down");
      await expect(readMetricCatalog()).rejects.toThrow("The catalog is down");

      expect(api.requests.catalog).toBe(2);

      serveCalendarApi();
      await readMetricCatalog();
      forgetMetricCatalog();
      await readMetricCatalog();

      expect(readServedApi().requests.catalog).toBe(2);
    });
  });
});
