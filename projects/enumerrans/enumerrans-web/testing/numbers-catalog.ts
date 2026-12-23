import { toQueryCatalog } from "../src/components/numbers-page/hooks/use-numbers-query/numbers-catalog.utilities";

import { FIXTURE_CATALOG } from "./api/numbers-api";

/** The catalog the query bar offers over the fixture API's. */
export const CATALOG = toQueryCatalog(FIXTURE_CATALOG);
