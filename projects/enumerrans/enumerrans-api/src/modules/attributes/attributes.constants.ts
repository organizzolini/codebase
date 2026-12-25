import { BUCKETS, TAGS } from "@codebase/enumerrans-core";

import { tagColumnOf } from "../numbers-query/modules/filtering-sql/filtering-sql.utilities";
import {
  bucketRankSql,
  bucketSlugSql,
} from "../numbers-query/modules/grouping-sql/grouping-sql.utilities";

// 🔐 Private Constants

// 🔑 Public Constants

/** One row counting the numbers under each tag. */
export const TAG_COUNTS_SQL = `select (count(*))::integer as "total", ${TAGS.map(
  ({ slug }) =>
    `(count(*) filter (where n."${tagColumnOf(slug)}"))::integer as "${slug}"`,
).join(", ")}
from enumerrans_analytical.numbers as n`;

/** The one row needs no more. */
export const TAG_COUNTS_SORT = [`"total"`] as const;

/** Each bucket set's headings over every number, as its level has them. */
export const BUCKETS_SQL = `select * from (${BUCKETS.map(
  (bucket) =>
    `select '${bucket.slug}' as "set", ${bucketSlugSql(bucket)} as "slug", g."rank", g."count"
from (select ${bucketRankSql(bucket)} as "rank", (count(*))::integer as "count" from enumerrans_analytical.numbers as n group by 1) as g`,
).join("\nunion all\n")}) as b`;

/** `other` has no rank, so it ends its set. */
export const BUCKETS_SORT = [`"set"`, `"rank" is null`, `"rank"`] as const;
