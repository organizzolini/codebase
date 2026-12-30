import { z } from "zod";

import { queryInputSchema } from "@codebase/interface";

import { MAXIMUM_GROUP_FACETS } from "../grouping/grouping.constants";
import { MAXIMUM_GROUP_PAGE_SIZE } from "../pagination/pagination.constants";

// 🔐 Private Constants

/** The most metrics one query asks for: the calendar asks for many at once. */
const MAXIMUM_METRICS = 128;

// 🔑 Public Constants

/** GraphQL description for the query argument. */
export const CALENDAR_EVENTS_QUERY_DESCRIPTION =
  "Filtering, grouping, the opened path, columns and attributes, sorting and the page, as the shared query input.";

/** GraphQL description for the metrics argument. */
export const CALENDAR_EVENTS_METRICS_DESCRIPTION =
  "Metric slugs to measure: each group's, or the whole set's when ungrouped.";

/** GraphQL description for the zone of an answer. */
export const TIMEZONE_DESCRIPTION =
  "The IANA time zone every answer is in: always America/New_York.";

/** GraphQL description for the filtering argument of attributes. */
export const ATTRIBUTES_FILTERING_DESCRIPTION = "The events each value counts.";

/** The query the API answers, within its limits. */
export const CALENDAR_QUERY_SCHEMA = queryInputSchema({
  groupingFacets: MAXIMUM_GROUP_FACETS,
  pageSize: MAXIMUM_GROUP_PAGE_SIZE,
  pathLength: MAXIMUM_GROUP_FACETS,
});

/** The metric slugs a query asks for. */
export const CALENDAR_METRICS_SCHEMA = z
  .array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
  .max(MAXIMUM_METRICS);
