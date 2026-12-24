import { toQueryCatalog } from "../src/components/numbers-page/components/numbers-query-bar/numbers-catalog.utilities";

import { FIXTURE_CATALOG } from "./api/numbers-api";

/** The catalog the query bar offers over the fixture API's. */
export const CATALOG = toQueryCatalog(FIXTURE_CATALOG);
