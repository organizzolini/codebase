import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  attributesOptions,
  metricCatalogOptions,
} from "../../../calendar-frame/events-api.utilities";
import { UNREAD_CATALOG } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.constants";
import { buildMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { readWindowDays } from "../../components/index-calendar/calendar-loader.utilities";

import type {
  UseShownPageOptions,
  UseShownPageResult,
} from "./use-shown-page.types";

// 🧩 Hook

/**
 * Gives the page to draw: what the load gave, else a page of the link alone, for its controls.
 */
export function useShownPage(
  options: Readonly<UseShownPageOptions>,
): UseShownPageResult {
  const { data, search } = options;

  // 🪝 Hooks
  // The load sends these reads; here they are only watched.
  const { data: attributes } = useQuery({
    ...attributesOptions(readWindowDays(search)),
    enabled: false,
  });
  const { data: metrics } = useQuery({
    ...metricCatalogOptions(),
    enabled: false,
  });

  // 🏗 Setup
  const loaded = useMemo(() => {
    if (data !== undefined) return data;

    return {
      // The layouts read the link's days themselves.
      anchor: new Date(),
      // The bar takes both or neither: it cannot tell a metric from an attribute by one alone.
      ...(attributes === undefined || metrics === undefined
        ? {
            attributes: [],
            catalog: UNREAD_CATALOG,
            valuedAttributes: [],
            // The data's zone is read with its attributes.
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }
        : { ...attributes, catalog: buildMetricCatalog(metrics) }),
      dataset: null,
      emptiness: null,
      events: [],
      filter: undefined,
      grouping: { facets: [] },
      groups: null,
      isDivided: false,
      layout: search.layout,
      metrics: null,
      page: null,
    };
  }, [attributes, data, metrics, search.layout]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isLoading: data === undefined, loaded };
}
