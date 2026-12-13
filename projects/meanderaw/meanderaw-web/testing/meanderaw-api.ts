import { graphql } from "msw/graphql";

import { DEFAULT_MEANDERAW_API_URL } from "../src/components/gallery/meander-gallery/meanders-api.constants";

/** The meanderaw API's GraphQL endpoint, answered by typed test handlers. */
export const meanderawApi = graphql.link(DEFAULT_MEANDERAW_API_URL);
