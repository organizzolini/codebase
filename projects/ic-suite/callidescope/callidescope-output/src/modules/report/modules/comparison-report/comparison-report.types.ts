// 🏷️ Types

import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
} from "@callidescope/interface";

/** One row, stack or name of a rendered comparison: what shortening drops. */
export type ComparisonItem = (
  | {
      readonly change: CallStackChange;
      readonly kind: "change";
      readonly side: "created" | "deleted";
    }
  | {
      readonly change: CallStackChange;
      readonly kind: "entry";
      readonly started: boolean;
    }
  | {
      readonly frames: readonly string[];
      readonly kind: "stack";
      readonly marked: readonly string[];
    }
  | { readonly kind: "updated"; readonly update: CallStackUpdate }
) & { readonly projectName: string };

/** What rendering a comparison reads. */
export interface RenderComparisonArguments {
  readonly comparison: CallidescopeComparison;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
}
