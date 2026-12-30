import type { QuerySqlMetric } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** How each metric is measured over a heading's texts, by its slug. */
export const LIBRARY_FACET_METRICS: readonly QuerySqlMetric[] = [
  { measures: [], slug: "texts", sql: `"count"` },
  {
    measures: [
      {
        aggregate: "count-distinct",
        name: "works",
        sql: "texts.work_slug",
      },
    ],
    slug: "works",
    sql: `"works"`,
  },
  {
    measures: [{ aggregate: "sum", name: "words", sql: "texts.word_count" }],
    slug: "total-words",
    sql: `"words"`,
  },
];
