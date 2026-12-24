import type { TreeItem } from "../../../items/items.types";
import type { Branch, ChangedFile } from "../../../snapshots/snapshots.types";

// 🏷️ Types

/** What `readCode` reads. */
export interface CodeArguments {
  /** One side's items; the declarations among them in the file are left out. */
  declarations: TreeItem[];
  /** The side's folder. */
  directory: string;
  /**
   * What becomes of import declarations: kept as written, reduced to the names they bring in, or left out.
   */
  imports: "drop" | "keep" | "names";
  /** `undefined` for a file the side does not have. */
  path: string | undefined;
}

/** What `sideOf` reads. */
export interface SideOfArguments {
  branch: Branch;
  /** The declarations to cut out of the file, if it holds them. */
  declarations: TreeItem[];
  file: ChangedFile;
  side: "after" | "before";
}

/** A span of a source to leave out. */
export interface Span {
  end: number;
  start: number;
}
