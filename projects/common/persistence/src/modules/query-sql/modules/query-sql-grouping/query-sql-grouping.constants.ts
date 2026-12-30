// 🔐 Private Constants

// 🔑 Public Constants

/** An item's column as flag and link terms write it, `n."prime"`. */
export const QUERY_SQL_ITEM_COLUMN = /\b[a-z_]\w*\."\w+"/gi;

/** A facet's own columns, beside its metrics and properties. */
export const QUERY_SQL_FACET_COLUMNS = [
  "path",
  "total",
  "items",
  "slug",
  "count",
];
