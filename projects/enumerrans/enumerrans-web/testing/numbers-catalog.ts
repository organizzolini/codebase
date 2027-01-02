import { toQueryCatalog } from "../src/components/numbers-page/components/numbers-query-bar/numbers-catalog.utilities";

import { FIXTURE_ATTRIBUTES } from "./api/numbers-api";

import type { NumbersCatalog } from "../src/components/numbers-page/numbers-page.types";

/** Views over the fixture's bucket sets. */
const VIEWS: NumbersCatalog["views"] = [
  {
    name: "By parity",
    query: { grouping: { facets: ["parity", "size"] } },
    slug: "by-parity",
  },
  {
    name: "Digit sums",
    query: {
      grouping: { facets: ["parity"] },
      selecting: { attributes: ["digit-sum"] },
    },
    slug: "digit-sums",
  },
  {
    name: "Biggest first",
    query: {
      grouping: { facets: ["parity"] },
      sorting: { facets: [{ field: "count", order: "DESCENDING" }] },
    },
    slug: "biggest-first",
  },
  {
    name: "Weird numbers",
    query: {
      filtering: {
        rules: [{ field: "abundant-type", operator: "IS", values: ["weird"] }],
      },
      grouping: { facets: ["parity"] },
    },
    slug: "weird-numbers",
  },
];

/** The catalog the query bar offers over the fixture API's. */
export const CATALOG: NumbersCatalog = {
  ...toQueryCatalog(FIXTURE_ATTRIBUTES),
  views: VIEWS,
};
