// 🏷️ Types

import type {
  CallStackChange,
  CallStackUpdate,
  UnresolvedEntryPointKind,
} from "@callidescope/interface";

/** One row, stack or name of a rendered comparison: what shortening drops. */
export type ComparisonItem = (
  | {
      readonly address: string;
      /** Set when more than one project declared the address. */
      readonly declaredBy?: string | undefined;
      readonly kind: "unresolved";
      readonly reason: UnresolvedEntryPointKind;
      readonly sides: "after only" | "before and after" | "before only";
    }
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
      /** The project of its first frame. */
      readonly startProjectName: string;
      /** Set when the project it starts in needs saying. */
      readonly startsIn?: string | undefined;
    }
  | { readonly kind: "updated"; readonly update: CallStackUpdate }
) & { readonly projectName: string };

/** A chain of calls as found, before those that are tails are folded away. */
export interface FoundStack {
  readonly frames: readonly string[];
  readonly marked: readonly string[];
  /** The project of the row it was found for, which heads it. */
  readonly projectName: string;
  /** The project of its first frame. */
  readonly startProjectName: string;
}
