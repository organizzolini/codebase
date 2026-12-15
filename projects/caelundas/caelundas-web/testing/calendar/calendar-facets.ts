import { findFacets } from "../../src/components/query-bar/components/query-data/components/data-api/events-api.utilities";

import {
  type CalendarApiOptions,
  serveCalendarApi,
} from "./calendar-api/calendar-api";

import type { FacetFieldsFragment } from "../../src/graphql/generated/operations";

/**
 * The facets the mocked API answers for the dataset, from the fixture unless a test hands others.
 */
export async function findFixtureFacets(
  options: CalendarApiOptions = {},
): Promise<FacetFieldsFragment[]> {
  serveCalendarApi(options);

  return findFacets();
}
