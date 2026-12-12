import { graphql } from "msw/graphql";

import { DEFAULT_LEXICO_API_URL } from "../src/components/search/search-results/search-api.constants";

/**
 * The lexico API's GraphQL endpoint as a test double: handlers on it answer
 * only its requests, and each operation is typed by its generated document.
 */
export const lexicoApi = graphql.link(DEFAULT_LEXICO_API_URL);
