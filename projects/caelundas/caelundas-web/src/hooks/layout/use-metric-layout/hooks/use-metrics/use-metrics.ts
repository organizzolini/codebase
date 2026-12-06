import { useEffect, useState } from "react";
import { z } from "zod";

import {
  toEventFilterInput,
  withDateRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { toEventGroupingInput } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-input.utilities";
import { useCalendarDays } from "../../../../calendar/use-calendar-days/use-calendar-days";
import { useEventsApi } from "../../../../tags/use-events-api/use-events-api";

import {
  CACHED_METRIC_READS,
  METRICS_CACHE,
  NOTHING_SETTLED,
} from "./use-metrics.constants";

import type { MetricsData } from "../../../../../components/layouts/metrics/metrics.types";
import type { MetricsInput } from "../../../../../graphql/generated/operations";
import type {
  SettledMetrics,
  UseMetricsOptions,
  UseMetricsResult,
} from "./use-metrics.types";

// 🧩 Hook

/**
 * Reads the events' metrics for the table's days under the filter, grouped by every level, keeping the last answer while loading.
 */
export function useMetrics(
  options: Readonly<UseMetricsOptions>,
): UseMetricsResult {
  // 🪝 Hooks
  const { getRangeDates } = useCalendarDays();
  const { findMetrics } = useEventsApi();
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<MetricsData | undefined>();
  const [settled, setSettled] = useState<SettledMetrics>(NOTHING_SETTLED);

  // 🏗 Setup
  const { anchor, compare, filter, grouping, lastDay, metrics } = options;
  // The API's input as text: it keys the cache and the effect that reads.
  const days = getRangeDates(anchor, lastDay);
  const input: MetricsInput = {
    compareToPrevious: compare,
    filter: withDateRule(toEventFilterInput(filter), [days.first, days.last]),
    grouping: toEventGroupingInput(grouping)?.levels ?? null,
    metrics: [...metrics],
  };
  const key = JSON.stringify(input);
  const readKey = `${key}#${String(attempt)}`;

  // 💪 Handlers
  const refetch = (): void => {
    forgetMetrics(key);
    setAttempt((count) => count + 1);
  };

  // ♻️ Lifecycle
  useEffect(() => {
    let isCurrent = true;

    const read = METRICS_CACHE.get(key) ?? findMetrics(parseMetricsKey(key));

    rememberMetrics(key, read);
    read.then(
      (loaded) => {
        if (isCurrent) {
          setData(loaded);
          setSettled({ error: undefined, key: readKey, status: "ready" });
        }
      },
      (error: unknown) => {
        if (isCurrent) {
          setSettled({ error: toError(error), key: readKey, status: "error" });
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [key, readKey]);

  // 🎁 Result
  return {
    data,
    error: settled.key === readKey ? settled.error : undefined,
    refetch,
    status: settled.key === readKey ? settled.status : "loading",
  };
}

// 🔏 Private Functions

/**
 * Forgets the answer kept for an input, so the next read asks the API again.
 */
function forgetMetrics(key: string): void {
  METRICS_CACHE.delete(key);
}

/**
 * The API's input a cache key was written from.
 */
function parseMetricsKey(key: string): MetricsInput {
  return z.custom<MetricsInput>().parse(JSON.parse(key));
}

/**
 * Keeps a read under its input key as the most recent, and drops the least recent past the limit; a failed read is forgotten.
 */
function rememberMetrics(key: string, read: Promise<MetricsData>): void {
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
function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}
