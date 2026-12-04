import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../testing/calendar/calendar-api";
import { CATALOG } from "../../../../testing/metrics/metric-catalog";

import { useCatalogReader } from "./use-catalog-reader";

const { forgetMetricCatalog, readMetricCatalog, toCatalogStatus } = renderHook(
  () => useCatalogReader(),
).result.current;

describe(useCatalogReader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCatalogReader());

    expect(result.current).toStrictEqual({
      forgetMetricCatalog: expect.any(Function) as unknown,
      readMetricCatalog: expect.any(Function) as unknown,
      toCatalogStatus: expect.any(Function) as unknown,
    });
  });

  describe("metric-catalog-provider utilities", () => {
    describe(toCatalogStatus, () => {
      it("is ready with the catalog, an error with only a cause, else loading", () => {
        expect(toCatalogStatus({ catalog: CATALOG, error: undefined })).toBe(
          "ready",
        );
        expect(
          toCatalogStatus({ catalog: undefined, error: new Error("down") }),
        ).toBe("error");
        expect(toCatalogStatus({ catalog: undefined, error: undefined })).toBe(
          "loading",
        );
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

        await expect(readMetricCatalog()).rejects.toThrow(
          "The catalog is down",
        );
        await expect(readMetricCatalog()).rejects.toThrow(
          "The catalog is down",
        );

        expect(api.requests.catalog).toBe(2);

        serveCalendarApi();
        await readMetricCatalog();
        forgetMetricCatalog();
        await readMetricCatalog();

        expect(readServedApi().requests.catalog).toBe(2);
      });
    });
  });
});
