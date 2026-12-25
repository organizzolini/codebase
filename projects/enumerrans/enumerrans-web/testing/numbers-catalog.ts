import { toQueryCatalog } from "../src/components/numbers-page/components/numbers-query-bar/numbers-catalog.utilities";

import { FIXTURE_ATTRIBUTES } from "./api/numbers-api";

import type { NumbersCatalog } from "../src/components/numbers-page/numbers-page.types";

/** Views over the fixture's bucket sets. No real view selects anything. */
const VIEWS: NumbersCatalog["views"] = [
  { grouping: ["parity", "size"], name: "By parity", slug: "by-parity" },
  {
    grouping: ["parity"],
    name: "Digit sums",
    selecting: { attributes: ["digit-sum"] },
    slug: "digit-sums",
  },
  {
    grouping: ["parity"],
    name: "Biggest first",
    slug: "biggest-first",
    sorting: { levels: [{ field: "count", order: "DESCENDING" }] },
  },
];

/** The catalog the query bar offers over the fixture API's. */
export const CATALOG: NumbersCatalog = {
  ...toQueryCatalog(FIXTURE_ATTRIBUTES),
  views: VIEWS,
};
