import { graphql } from "msw/graphql";

import { DEFAULT_MEANDERAW_API_URL } from "../src/components/meanders-page/meanders-page.constants";

/** The meanderaw API's GraphQL endpoint, answered by typed test handlers. */
export const meanderawApi = graphql.link(DEFAULT_MEANDERAW_API_URL);
