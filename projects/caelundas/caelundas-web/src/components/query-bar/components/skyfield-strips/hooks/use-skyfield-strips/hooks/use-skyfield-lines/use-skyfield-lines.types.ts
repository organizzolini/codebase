import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** Inputs for the Lines strip. */
export interface UseSkyfieldLinesParameters {
  aspects: readonly string[];
  change: (next: SkySearchChange) => void;
  constellations: readonly string[];
  ecliptic: boolean;
  onSkyPick: (leaf: string) => void;
  signPie: boolean;
  signs: readonly string[];
  skyNodes: readonly CascaderNode[] | undefined;
  skyValue: readonly string[];
}

/** The combined Lines query strip model. */
export interface UseSkyfieldLinesResult {
  lines: QueryStripModel;
}
