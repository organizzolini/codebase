import { describe, expect, it } from "vitest";

import { CACHED_METRIC_READS, METRICS_CACHE } from "./use-metrics.constants";
import {
  forgetMetrics,
  parseMetricsKey,
  rememberMetrics,
  toError,
} from "./use-metrics.utilities";

import type { MetricsData } from "../../../../../components/layouts/metrics/metrics.types";

const ANSWER: MetricsData = { groups: [], timezone: "UTC", total: [] };

function toKey(days = 30): string {
  return JSON.stringify({
    compareToPrevious: false,
    filter: {
      combinator: "AND",
      rules: [
        {
          operator: "between",
          path: ["date"],
          values: ["2026-03-01", `2026-03-${String(days)}`],
        },
      ],
    },
    grouping: null,
    metrics: ["events", "unique-names"],
  });
}

describe("use-metrics utilities", () => {
  describe(toError, () => {
    it("keeps an error, and writes anything else as one", () => {
      const error = new Error("It broke");

      expect(toError(error)).toBe(error);
      expect(toError("It broke").message).toBe("It broke");
    });
  });

  describe(forgetMetrics, () => {
    it("forgets the answer kept for a key", () => {
      rememberMetrics("kept", Promise.resolve(ANSWER));
      forgetMetrics("kept");

      expect(METRICS_CACHE.has("kept")).toBe(false);
    });
  });

  describe(parseMetricsKey, () => {
    it("reads the input a key was written from", () => {
      expect(parseMetricsKey(toKey(1))).toMatchObject({
        metrics: ["events", "unique-names"],
      });
    });
  });

  describe(rememberMetrics, () => {
    it("keeps a read under its key, as the most recent", () => {
      const read = Promise.resolve(ANSWER);

      rememberMetrics("first", Promise.resolve(ANSWER));
      rememberMetrics("second", read);
      rememberMetrics("first", read);

      expect([...METRICS_CACHE.keys()]).toStrictEqual(["second", "first"]);
    });

    it("forgets a failed read, so a retry asks again", async () => {
      expect.hasAssertions();

      const failed = Promise.reject(new Error("The API is down"));

      rememberMetrics("failed", failed);

      await expect(failed).rejects.toThrow("The API is down");

      expect(METRICS_CACHE.has("failed")).toBe(false);
    });

    it("keeps only the most recent reads", () => {
      for (let day = 1; day <= CACHED_METRIC_READS + 1; day += 1) {
        rememberMetrics(toKey(day), Promise.resolve(ANSWER));
      }

      expect(METRICS_CACHE.size).toBe(CACHED_METRIC_READS);
      expect(METRICS_CACHE.has(toKey(1))).toBe(false);
    });
  });
});
