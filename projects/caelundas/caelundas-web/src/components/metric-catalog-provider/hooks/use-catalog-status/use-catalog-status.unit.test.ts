import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import { CATALOG } from "../../../../../testing/metrics/metric-catalog";

import { useCatalogStatus } from "./use-catalog-status";

const { forgetMetricCatalog, readMetricCatalog, toCatalogStatus } = renderHook(
  () => useCatalogStatus(),
).result.current;

describe(useCatalogStatus, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCatalogStatus());

    expect(result.current).toStrictEqual({
      askMetricCatalog: expect.anything(),
      forgetMetricCatalog: expect.anything(),
      readMetricCatalog: expect.anything(),
      toCatalogStatus: expect.anything(),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCatalogStatus());
    const first = result.current;

    rerender();

    expect(result.current.askMetricCatalog).toBe(first.askMetricCatalog);
    expect(result.current.forgetMetricCatalog).toBe(first.forgetMetricCatalog);
    expect(result.current.readMetricCatalog).toBe(first.readMetricCatalog);
    expect(result.current.toCatalogStatus).toBe(first.toCatalogStatus);
  });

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

  describe("askMetricCatalog", () => {
    it("reads the API's catalog once, and is the same function across a rerender", async () => {
      serveCalendarApi();

      const { rerender, result } = renderHook(() => useCatalogStatus());
      const first = result.current.askMetricCatalog;

      const catalog = await first();

      rerender();

      expect(result.current.askMetricCatalog).toBe(first);
      await expect(result.current.askMetricCatalog()).resolves.toBe(catalog);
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
