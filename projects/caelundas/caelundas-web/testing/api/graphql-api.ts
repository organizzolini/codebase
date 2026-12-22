import {
  graphqlMockServer,
  resetGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "@codebase/interface/testing";

// The constants files, not the loader's utilities, which would load the
// whole filter and grouping model into every test file that uses the API.
import {
  CALENDAR_EVENTS_CACHE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
  PENDING_CALENDAR_BATCH,
} from "../../src/components/calendar-frame/events-api.constants";
import { CATALOG_CACHE } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";

import { graphqlLifecycle } from "./graphql-lifecycle";

graphqlLifecycle.start = startGraphqlMockServer;
graphqlLifecycle.reset = async () => {
  // First, as a response still on its way would fill the caches again.
  await resetGraphqlMockServer();
  CALENDAR_EVENTS_CACHE.clear();
  PENDING_CALENDAR_BATCH.current = undefined;
  CONSTANTS_CACHE.clear();
  FACETS_CACHE.clear();
  CATALOG_CACHE.clear();
};
graphqlLifecycle.stop = stopGraphqlMockServer;

/**
 * Serves the GraphQL endpoint a test's web code talks to, answering with handlers on its typed link.
 */
export function serveGraphqlApi(
  ...handlers: Parameters<typeof graphqlMockServer.use>
): void {
  graphqlMockServer.use(...handlers);
}
