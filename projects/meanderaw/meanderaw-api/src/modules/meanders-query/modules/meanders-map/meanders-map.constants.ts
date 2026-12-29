import type { QuerySqlLinkTable } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** The attributes every meander row holds itself, in tie order. */
export const MEANDER_COLUMNS: readonly string[] = ["rows", "columns"];

/** The table linking meanders to their attributes' values. */
export const MEANDER_LINKS: QuerySqlLinkTable = {
  item: "meander_id",
  table: "meander_attributes",
  type: "uuid",
  value: "attribute_id",
};
