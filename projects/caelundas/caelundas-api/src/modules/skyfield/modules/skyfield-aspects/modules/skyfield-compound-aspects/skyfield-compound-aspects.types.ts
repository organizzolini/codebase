import type { SkyfieldAspectPlacement } from "../../../../skyfield.types";

// 🏷️ Types

/** Read-only index of simple aspect placements keyed by `<slug>|<bodyA>|<bodyB>`. */
export type EdgeIndex = ReadonlyMap<string, SkyfieldAspectPlacement>;

/** Mutable map of matched compound edges keyed by canonical `<bodyA>|<bodyB>`. */
export type EdgeMap = Map<string, SkyfieldAspectPlacement>;

/** Shared context passed between compound aspect pattern matchers. */
export type PatternContext = Readonly<{
  focalFilter: ReadonlySet<string>;
  index: EdgeIndex;
  matches: EdgeMap;
  wanted: ReadonlySet<string>;
}>;
