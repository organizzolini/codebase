import { graphql } from "msw/graphql";

import { DEFAULT_MEANDERAW_API_URL } from "../src/components/gallery/meander-gallery/meanders-api.constants";

/**
 * The meanderaw API's GraphQL endpoint as a test double: handlers on it answer
 * only its requests, and each operation is typed by its generated document.
 */
export const meanderawApi = graphql.link(DEFAULT_MEANDERAW_API_URL);
