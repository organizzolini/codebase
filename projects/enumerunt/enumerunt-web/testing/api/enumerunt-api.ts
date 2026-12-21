import { graphql } from "msw/graphql";

import { DEFAULT_ENUMERUNT_API_URL } from "../../src/components/numbers-page/numbers-page.constants";

/** The enumerunt API's GraphQL endpoint, answered by typed test handlers. */
export const enumeruntApi = graphql.link(DEFAULT_ENUMERUNT_API_URL);
