// 🔐 Private Constants

// 🔑 Public Constants

/** An item's column as flag and link terms write it, `n."prime"`. */
export const QUERY_SQL_ITEM_COLUMN = /\b[a-z_]\w*\."\w+"/gi;

/** The records kept, over `"grouping"`'s counts. */
export const QUERY_SQL_GROUPED_ITEMS = `coalesce(sum("count"), 0)::integer as "items" from "grouping"`;
