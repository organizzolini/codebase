import type { ReactNode } from "react";

// 🏷️ Types

/** A column of the table, and what its head shows. */
export interface ResultsTableColumn {
  name: ReactNode;
  slug: string;
  /** In rem; a table with pinned headings needs every column's. */
  width?: number;
}
