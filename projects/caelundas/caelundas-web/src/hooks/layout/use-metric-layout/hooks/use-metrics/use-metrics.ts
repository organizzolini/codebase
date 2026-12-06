import { useEffect, useState } from "react";

import { getRangeDates } from "../../../../../components/calendar/events-calendar/components/calendar-days/calendar-days.utilities";
import { findMetrics } from "../../../../../components/calendar/events-calendar/components/events-api/events-api.utilities";
import {
  toEventFilterInput,
  withDateRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { toEventGroupingInput } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-input.utilities";

import { METRICS_CACHE, NOTHING_SETTLED } from "./use-metrics.constants";
import {
  forgetMetrics,
  parseMetricsKey,
  rememberMetrics,
  toError,
} from "./use-metrics.utilities";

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
