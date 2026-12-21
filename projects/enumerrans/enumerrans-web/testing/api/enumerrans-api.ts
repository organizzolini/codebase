import { graphql } from "msw/graphql";

import { DEFAULT_ENUMERRANS_API_URL } from "../../src/components/numbers-page/numbers-page.constants";

/** The enumerrans API's GraphQL endpoint, answered by typed test handlers. */
export const enumerransApi = graphql.link(DEFAULT_ENUMERRANS_API_URL);
