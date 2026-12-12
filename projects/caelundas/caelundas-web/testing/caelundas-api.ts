import { graphql } from "msw/graphql";

import { DEFAULT_CAELUNDAS_API_URL } from "../src/components/querying/query-bar/components/query-data/components/data-api/events-api.constants";

/**
 * The caelundas API's GraphQL endpoint as a test double: handlers on it answer
 * only its requests, and each operation is typed by its generated document.
 */
export const caelundasApi = graphql.link(DEFAULT_CAELUNDAS_API_URL);
