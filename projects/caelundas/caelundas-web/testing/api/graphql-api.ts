import { graphqlTestServer } from "@codebase/interface/testing";
import { registerTestServer } from "@codebase/testing/test-server";

// The constants files, not the loader's utilities, which would load the
// whole filter and grouping model into every test file that uses the API.
import {
  CALENDAR_EVENTS_CACHE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
  PENDING_CALENDAR_BATCH,
} from "../../src/components/calendar-frame/events-api.constants";
import { CATALOG_CACHE } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";

// Replaces the registration that importing `@codebase/interface/testing` made.
registerTestServer({
  ...graphqlTestServer,
  reset: async () => {
    // First, as a response still on its way would fill the caches again.
    await graphqlTestServer.reset();
    CALENDAR_EVENTS_CACHE.clear();
    PENDING_CALENDAR_BATCH.current = undefined;
    CONSTANTS_CACHE.clear();
    FACETS_CACHE.clear();
    CATALOG_CACHE.clear();
  },
});

// From here, so that a test which serves handlers also gets the cache clearing.
export { serveGraphqlApi } from "@codebase/interface/testing";
