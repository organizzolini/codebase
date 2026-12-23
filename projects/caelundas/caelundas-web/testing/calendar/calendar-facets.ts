import { findFacets } from "../../src/components/calendar-frame/events-api.utilities";
import { createTestQueryClient } from "../api/query-client";

import { serveCalendarApi } from "./calendar-api/calendar-api";

import type { FacetFieldsFragment } from "../../src/graphql/generated/operations";
import type { CalendarApiOptions } from "./calendar-api/calendar-api";

/**
 * The facets the mocked API answers for the dataset, from the fixture unless a test hands others.
 */
export async function findFixtureFacets(
  options: CalendarApiOptions = {},
): Promise<FacetFieldsFragment[]> {
  serveCalendarApi(options);

  return findFacets(createTestQueryClient());
}
