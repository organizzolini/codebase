import { findValuedAttributes } from "../../src/components/calendar-frame/events-api.utilities";
import { createTestQueryClient } from "../api/query-client";

import { serveCalendarApi } from "./calendar-api/calendar-api";

import type { ValuedAttribute } from "../../src/components/calendar-frame/events-api.types";
import type { CalendarApiOptions } from "./calendar-api/calendar-api";

/**
 * The attributes the mocked API answers for the dataset, from the fixture unless a test hands others.
 */
export async function findFixtureAttributes(
  options: CalendarApiOptions = {},
): Promise<ValuedAttribute[]> {
  serveCalendarApi(options);

  return findValuedAttributes(createTestQueryClient());
}
