// 🏷️ Types

/** What a page of numbers is ordered with. */
export interface NumberPageInput {
  readonly direction: "asc" | "desc";
  /** The statement's parameters so far, which the page extends. */
  readonly parameters: unknown[];
  readonly sort: SortKey;
}

/** What `sorting` orders by, and how its pages are found. */
export interface SortKey {
  /** Over the key `k`: ordered as it is, many numbers to a value. */
  readonly bucket: string;
  /** The number columns it reads. */
  readonly columns: readonly string[];
  readonly key: string;
  /** When a bucket is one key, of many numbers, so split by number. */
  readonly tied: string;
}
