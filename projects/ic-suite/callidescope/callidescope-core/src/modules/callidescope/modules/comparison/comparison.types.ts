// 🏷️ Types

import type { CallidescopeMeasurement } from "../../callidescope.types";
import type { MeasuredCallable } from "../call-stacks/call-stacks.types";

/** Arguments for comparing two measurements. */
export interface CompareCallStacksArguments {
  readonly after: Pick<CallidescopeMeasurement, "callStacks">;
  readonly before: Pick<CallidescopeMeasurement, "callStacks">;
  /** Git's renames: the path each renamed file had, to the one it has. */
  readonly renames: ReadonlyMap<string, string>;
}

/**
 * One side's call stacks, keyed so the two sides pair up: by address, and by
 * source order among the callables sharing one.
 */
export interface ComparisonSide {
  readonly callables: ReadonlyMap<string, MeasuredCallable>;
  /** Each entry point's deepest path, as keys of `callables`, itself first. */
  readonly paths: ReadonlyMap<string, readonly string[]>;
  readonly unreached: ReadonlySet<string>;
}
