import { useCallback, useEffect, useState } from "react";
import { z } from "zod";

import { queryApi } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { MetricsDocument } from "../../../../../graphql/generated/operations";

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
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<MetricsData | undefined>();
  const [settled, setSettled] = useState<SettledMetrics>(NOTHING_SETTLED);

  // 🏗 Setup
  // The API's input as text: it keys the cache and the effect that reads.
  const key = JSON.stringify(input);
  const readKey = `${key}#${String(attempt)}`;

  // Reads a period's event metrics, for the whole set and each group, with the previous period's when asked.
  const findMetrics = useCallback(
    async (metricsInput: MetricsInput): Promise<MetricsData> => {
      const { metrics } = await queryApi(MetricsDocument, {
        input: metricsInput,
      });

      return metrics;
    },
    [],
  );

  // Forgets the answer kept, so the next read asks the API again.
  const refetch = useCallback((): void => {
    METRICS_CACHE.delete(key);
    setAttempt((count) => count + 1);
  }, [key]);

  // 💪 Handlers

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
  }, [findMetrics, key, readKey]);

  // 🎁 Result
  return {
    data,
    error: settled.key === readKey ? settled.error : undefined,
    refetch,
    status: settled.key === readKey ? settled.status : "loading",
  };
}
