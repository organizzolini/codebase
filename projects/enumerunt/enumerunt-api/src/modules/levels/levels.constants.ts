import type { BitmapTables } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** Enumerunt's tables and columns, as the bitmap query service names them. */
export const BITMAP_TABLES: BitmapTables = {
  filters: {
    bitmap: "numbers",
    count: "count",
    group: "group_id",
    slug: "slug",
    table: "filters",
  },
  groups: { id: "id", slug: "slug", table: "groups" },
  members: { key: "value", table: "numbers" },
};

/** The sort slug that orders headings by their count. */
export const COUNT_SORT = "count";

/** The filter columns that order headings by value, or by start, when no count sort is asked. */
export const HEADING_ORDER = ["value", "start"] as const;

/** The sort slug that orders members by their own value. */
export const VALUE_SORT = "value";
