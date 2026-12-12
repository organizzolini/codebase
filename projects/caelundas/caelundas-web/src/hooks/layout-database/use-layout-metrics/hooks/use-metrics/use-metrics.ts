import { useEffect, useState } from "react";
import { z } from "zod";

import { useEventsApi } from "../../../../query-data/use-events-api/use-events-api";

import {
  CACHED_METRIC_READS,
  METRICS_CACHE,
  NOTHING_SETTLED,
} from "./use-metrics.constants";

import type { MetricsData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { MetricsInput } from "../../../../../graphql/generated/operations";
import type { SettledMetrics, UseMetricsResult } from "./use-metrics.types";

// 🧩 Hook

/**
 * Reads the events' metrics the API's input asks for, once for an input of the same value, keeping the last answer while loading.
 */
export function useMetrics(input: Readonly<MetricsInput>): UseMetricsResult {
  // 🪝 Hooks
  const { findMetrics } = useEventsApi();
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<MetricsData | undefined>();
  const [settled, setSettled] = useState<SettledMetrics>(NOTHING_SETTLED);

  // 🏗 Setup
  // The API's input as text: it keys the cache and the effect that reads.
  const key = JSON.stringify(input);
  const readKey = `${key}#${String(attempt)}`;

  // 💪 Handlers
  const refetch = (): void => {
    // Forgets the answer kept, so the next read asks the API again.
    METRICS_CACHE.delete(key);
    setAttempt((count) => count + 1);
  };

  // ♻️ Lifecycle
  useEffect(() => {
    let isCurrent = true;

    const read =
      METRICS_CACHE.get(key) ??
      findMetrics(z.custom<MetricsInput>().parse(JSON.parse(key)));

    // Set again at the back, so the least recently read goes first.
    METRICS_CACHE.delete(key);
    METRICS_CACHE.set(key, read);

    for (const oldest of METRICS_CACHE.keys()) {
      if (METRICS_CACHE.size <= CACHED_METRIC_READS) {
        break;
      }

      METRICS_CACHE.delete(oldest);
    }

    read.then(
      (loaded) => {
        if (isCurrent) {
          setData(loaded);
          setSettled({ error: undefined, key: readKey, status: "ready" });
        }
      },
      (error: unknown) => {
        // A failed read is forgotten, left or not.
        METRICS_CACHE.delete(key);

        if (isCurrent) {
          setSettled({
            error: error instanceof Error ? error : new Error(String(error)),
            key: readKey,
            status: "error",
          });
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
