import { z } from "zod";

import type {
  EventPageQuery,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type { EventsDataset } from "../data-loader/calendar-records.types";
import type { MetricsData } from "./events-api.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The API's default GraphQL URL, when the build variable is unset.
 */
export const DEFAULT_CAELUNDAS_API_URL = "http://localhost:6173/graphql";

/**
 * Validates a GraphQL response envelope: data and errors.
 */
export const responseSchema = z.object({
  data: z.unknown().optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

// Enough recent windows to step back and forth through a few months, or
// views, without reading any of them twice.
export const CACHED_READS = 24;

export const CONSTANTS_CACHE = new Map<
  string,
  Promise<{
    dataset: EventsDataset | null;
    defaultFilter: EventFilterQuery | undefined;
    views: ResolvedView[];
  }>
>();

export const FACETS_CACHE = new Map<string, Promise<FacetFieldsFragment[]>>();

export const METRICS_CACHE = new Map<string, Promise<MetricsData>>();

export const PAGES_CACHE = new Map<string, Promise<EventPageQuery>>();
