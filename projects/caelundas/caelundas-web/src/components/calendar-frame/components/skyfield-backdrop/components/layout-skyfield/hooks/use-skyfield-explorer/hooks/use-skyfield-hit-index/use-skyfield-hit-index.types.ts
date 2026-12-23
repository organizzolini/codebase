import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldConstellationDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldLabelBox,
  SkyfieldShape,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldView,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldHoveredAspect } from "../../use-skyfield-explorer.types";
import type { SkyfieldCandidate } from "../use-skyfield-hover/use-skyfield-hover.types";

// 🏷️ Types

/** A candidate, and how bright it is. */
export type RankedCandidate = SkyfieldCandidate<SkyfieldHitItem> & {
  magnitude: number;
};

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
  view: SkyfieldView;
  /** The renderer's labels, measured when the index is built. */
  wheelShapes: readonly SkyfieldShape[];
}

/** What a screen point landed on. */
export interface SkyfieldPointedHit {
  item: SkyfieldHitItem;
  /** Where the canvas sits on screen. */
  origin: Readonly<{ left: number; top: number }>;
  /** What a click would focus. */
  target: SkyfieldTarget | undefined;
}

/** How a pointer reads the sky on screen. */
export interface UseSkyfieldHitIndexResult {
  /** What a screen point lands on in the drawn sky. */
  readHit: (x: number, y: number) => SkyfieldPointedHit | undefined;
  /** The view's index, built again only once the view changes. */
  readHitIndex: (view: Readonly<SkyfieldHitView>) => SkyfieldHitIndex;
}
