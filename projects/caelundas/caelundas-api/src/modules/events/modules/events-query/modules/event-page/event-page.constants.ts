import { toClampedOffsetSql } from "../../events-query.constants";

import type { QuerySqlMap } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** A tie on a sort falls to the start, the name and the id, which is unique. */
export const EVENT_TIES: QuerySqlMap["ties"] = [
  "e.start",
  // By code point, as the analytical engine orders text.
  'e.name collate "C"',
  "e.id",
];

/** The builder's paging, but that a page past the last reads as the last. */
export const toEventPaging: NonNullable<QuerySqlMap["paging"]> = ({
  binder,
  keys,
  limit,
  offset,
  source,
}) => {
  const order = keys
    .map(({ direction, name }) => `${name} ${direction} nulls last`)
    .join(", ");
  const size = binder.bind(limit, "bigint");
  const skipped =
    offset === 0
      ? ""
      : ` offset ${toClampedOffsetSql(source, size, binder.bind(offset, "bigint"))}`;

  return {
    clauses: [
      `"pagination" as (select "id", row_number() over (order by ${order}) as "position" from (select * from ${source} order by ${order} limit ${size}${skipped}) as page)`,
    ],
    total: `select count(*) from ${source}`,
  };
};
