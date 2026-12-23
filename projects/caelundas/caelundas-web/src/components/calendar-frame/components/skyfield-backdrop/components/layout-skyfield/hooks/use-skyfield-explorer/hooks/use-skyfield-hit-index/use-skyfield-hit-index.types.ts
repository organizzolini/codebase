import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { SkyfieldConstellationDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldLabelBox } from "../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldView,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldHoveredAspect } from "../../use-skyfield-explorer.types";

// 🏷️ Types

/** An aspect or eclipse chord. */
export interface SkyfieldHitChord {
  /** What its hover card shows. */
  aspect: SkyfieldHoveredAspect;
  /** Every body of its event. */
  bodySlugs: readonly string[];
  end: ScreenPoint;
  kind: "aspect" | "eclipse";
  start: ScreenPoint;
}

/** Things in draw order, dots bucketed for a pointer to read. */
export interface SkyfieldHitIndex {
  /** Indexes of the dots in each cell. */
  cells: ReadonlyMap<number, readonly number[]>;
  cellSize: number;
  items: readonly SkyfieldHitItem[];
  /** Indexes of boxes and lines, read every time. */
  spread: readonly number[];
}

/** Something a pointer can land on; a label is its drawn box. */
export type SkyfieldHitItem =
  | SkyfieldHitChord
  | SkyfieldLabelBox
  | {
      designation: string;
      kind: "constellation";
      name: string;
      polylines: readonly (readonly ScreenPoint[])[];
    }
  | { kind: "body"; point: ScreenPoint; slug: string }
  | {
      kind: "star";
      point: ScreenPoint;
      star: SkyfieldSkyFieldsFragment["stars"][number];
    };

/** What narrows or names the things a sky lists. */
export interface SkyfieldHitOptions {
  /** Names the figures. */
  constellations: readonly SkyfieldConstellationDetail[];
  /** Whether the figure lines are drawn. */
  lines: boolean;
}

/** The published drawing an index is built from. */
export interface SkyfieldHitView extends SkyfieldHitOptions {
  /** Where the renderer drew each clickable label. */
  labels: readonly SkyfieldLabelBox[];
  view: SkyfieldView;
}

/** How a pointer reads the sky on screen. */
export interface UseSkyfieldHitIndexResult {
  /** The view's index, built again only once the view changes. */
  readHitIndex: (view: Readonly<SkyfieldHitView>) => SkyfieldHitIndex;
}
