// 🏷️ Types

import type {
  MeasuredCallable,
  MeasuredCallStacks,
} from "../callidescope/modules/call-stacks/call-stacks.types";
import type { UnresolvedComparedAddress } from "@callidescope/interface";

/** Arguments for comparing two measurements. */
export interface CompareCallStacksArguments {
  readonly after: ComparedSide;
  readonly before: ComparedSide;
  /** Git's renames: the path each renamed file had, to the one it has. */
  readonly renames: ReadonlyMap<string, string>;
}

/** One side as it was measured. */
export interface ComparedSide {
  readonly callStacks: MeasuredCallStacks;
  /** Declared entry-point addresses that named no callable on this side. */
  readonly unresolved: readonly Omit<UnresolvedComparedAddress, "side">[];
}

/**
 * One side's call stacks, keyed so the two sides pair up: by address, and by
 * source order among the callables sharing one.
 */
export interface ComparisonSide {
  readonly callables: ReadonlyMap<string, MeasuredCallable>;
  /** Each entry point's deepest path, as keys of `callables`, itself first. */
  readonly paths: ReadonlyMap<string, readonly string[]>;
}
