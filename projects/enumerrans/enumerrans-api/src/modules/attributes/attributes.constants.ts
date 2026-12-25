import { TAGS } from "@codebase/enumerrans-core";

import { tagColumnOf } from "../numbers-query/modules/filtering-sql/filtering-sql.utilities";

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
