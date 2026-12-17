import { graphql } from "msw/graphql";

import { DEFAULT_CAELUNDAS_API_URL } from "../../src/components/layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.constants";

/** The caelundas API's GraphQL endpoint, answered by typed test handlers. */
export const caelundasApi = graphql.link(DEFAULT_CAELUNDAS_API_URL);
