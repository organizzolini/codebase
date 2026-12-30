import type { UseSkyfieldStripsResult } from "../../../skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.types";
import type { QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** One camera setting: its steps, and its slider running the same way. */
export interface SkyfieldDialModel {
  maximum: number;
  minimum: number;
  /** Writes where the slider was let go, without its wait. */
  onRelease: () => void;
  onValueChange: (value: number) => void;
  step: number;
  /** The strip whose steps and name it has. */
  strip: QueryStripModel;
  /** What a slider's place reads as. */
  toText: (value: number) => string;
  value: number;
}

/** The strips the dials are drawn from. */
export type UseSkyfieldDialsParameters = Pick<
  UseSkyfieldStripsResult,
  "camera" | "formatZoom" | "viewed"
>;

/** The Altitude, Longitude, and Zoom dials. */
export interface UseSkyfieldDialsResult {
  dials: SkyfieldDialModel[];
}
