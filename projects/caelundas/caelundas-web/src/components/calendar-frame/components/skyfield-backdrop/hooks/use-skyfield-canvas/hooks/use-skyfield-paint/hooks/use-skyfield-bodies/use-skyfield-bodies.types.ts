import type { ScreenPoint } from "../../../../skyfield-projection.types";
import type {
  SkyfieldSceneBody,
  SkyfieldStroke,
} from "../../use-skyfield-paint.types";

// 🏷️ Types

/** A badge's symbol and words. */
export interface SkyfieldBadge {
  color: string;
  /** Height of the icons above the point. */
  iconY: number;
  symbols: string;
  text: string;
  /** Height of the words' baseline. */
  textY: number;
}

/** Two bodies a line joins, and where each shows. */
export interface SkyfieldChord {
  end: ScreenPoint;
  first: SkyfieldSceneBody;
  second: SkyfieldSceneBody;
  start: ScreenPoint;
}

/** A circle about a body; its width and dash stay screen pixels. */
export interface SkyfieldRing {
  fill?: Readonly<{ alpha: number; color: string }> | undefined;
  radius: number;
  stroke?: SkyfieldStroke | undefined;
}

/** How many body icons have been asked for ahead of painting. */
export interface UseSkyfieldBodiesResult {
  requested: number;
}
