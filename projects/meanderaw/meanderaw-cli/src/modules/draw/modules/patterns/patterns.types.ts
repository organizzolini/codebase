// 🏷️ Types

/** What linking one pattern reads besides its rules. */
export interface PatternLinking {
  /** The ids a meander holds each rule's tag by; absent without one. */
  readonly covering: ReadonlyMap<string, string[]>;
  /** The pattern's own tag. */
  readonly tagId: number;
}
