import type { ChangeItem } from "../../../items/items.types";

// 🏷️ Types

/** What `code` reads. */
export interface CodeArguments {
  /** One side's items; the declarations among them in the file are left out. */
  declarations: ChangeItem[];
  /** The side's folder. */
  directory: string;
  /**
   * What becomes of import declarations: kept as written, reduced to the names they bring in, or left out.
   */
  imports: "drop" | "keep" | "names";
  /** `undefined` for a file the side does not have. */
  path: string | undefined;
}

/** A span of a source to leave out. */
export interface Span {
  end: number;
  start: number;
}
