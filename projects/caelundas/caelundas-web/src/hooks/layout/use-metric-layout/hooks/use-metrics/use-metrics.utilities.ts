import { z } from "zod";

import { CACHED_METRIC_READS, METRICS_CACHE } from "./use-metrics.constants";

import type { MetricsData } from "../../../../../components/layouts/metrics/metrics.types";
import type { MetricsInput } from "../../../../../graphql/generated/operations";

// 🔏 Private Functions

/**
 * Forgets the answer kept for an input, so the next read asks the API again.
 */
export function forgetMetrics(key: string): void {
  METRICS_CACHE.delete(key);
}

// 🌎 Public Functions

/**
 * The API's input a cache key was written from.
 */
export function parseMetricsKey(key: string): MetricsInput {
  return z.custom<MetricsInput>().parse(JSON.parse(key));
}

/**
 * Keeps a read under its input key as the most recent, and drops the least recent past the limit; a failed read is forgotten.
 */
export function rememberMetrics(key: string, read: Promise<MetricsData>): void {
  // Set again at the back, so the least recently read goes first.
  METRICS_CACHE.delete(key);
  METRICS_CACHE.set(key, read);
  read.catch(() => {
    METRICS_CACHE.delete(key);
  });

  for (const oldest of METRICS_CACHE.keys()) {
    if (METRICS_CACHE.size <= CACHED_METRIC_READS) {
      break;
    }

    METRICS_CACHE.delete(oldest);
  }
}

/**
 * What a read failed with, as an error.
 */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}
