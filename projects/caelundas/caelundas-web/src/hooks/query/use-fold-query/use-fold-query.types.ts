import type { FoldableStrip } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";

// 🏷️ Types

/**
 * The link's folded strips and their handlers.
 */
export interface UseFoldQueryResult {
  /** Whether the link holds the default. */
  isDefault: boolean;
  /** Writes a change to the link. */
  onChange: (strips: readonly FoldableStrip[]) => void;
  /** Clears the link to the default. */
  onReset: () => void;
  /** What the link holds now. */
  value: readonly FoldableStrip[];
}
