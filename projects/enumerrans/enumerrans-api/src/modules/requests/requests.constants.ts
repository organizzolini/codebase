import type { BitmapTables } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** Enumerrans's tables and columns, as the bitmap query service names them. */
export const BITMAP_TABLES: BitmapTables = {
  filters: {
    bitmap: "numbers",
    count: "count",
    group: "group_id",
    heading: "is_heading",
    slug: "slug",
    table: "filters",
  },
  groups: { id: "id", slug: "slug", table: "groups" },
  members: { key: "value", table: "numbers" },
  // A tag filter has no value or start, so its tag's catalog rank orders it.
  ranks: { id: "id", rank: "rank", reference: "tag_id", table: "tags" },
};

/** The sort slug that orders headings by their count. */
export const COUNT_SORT = "count";

/** The columns that order headings when no count sort is asked. */
export const HEADING_ORDER = ["value", "start"] as const;

/** The sort slug that orders members by their own value. */
export const VALUE_SORT = "value";
