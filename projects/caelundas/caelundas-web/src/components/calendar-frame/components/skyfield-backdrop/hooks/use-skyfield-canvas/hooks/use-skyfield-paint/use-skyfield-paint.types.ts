import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldAlmanacSnapshot } from "../../../use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../skyfield-projection.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** A rectangle on the screen. */
export interface SkyfieldBox {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

/** A clickable mark and the key a click on it names. */
export type SkyfieldKeyedMark = SkyfieldMark & { key: string };

/** A clickable label and where it is drawn. */
export interface SkyfieldLabelBox {
  box: SkyfieldBox;
  key: string;
}

/** Draws one layer of the sky. */
export type SkyfieldLayer = (
  pen: SkyfieldPen,
  scene: SkyfieldScene,
  style: SkyfieldStyle,
) => void;

/** An upright mark: everything it holds is placed about its point. */
export interface SkyfieldMark {
  /** Opacity of the icons and words. */
  alpha: number;
  /** Color of a diamond drawn about the point. */
  diamond?: string | undefined;
  disc?: SkyfieldMarkDisc | undefined;
  icons: readonly SkyfieldMarkIcon[];
  point: ScreenPoint;
  texts: readonly SkyfieldMarkText[];
}

/** A circle behind a mark's icons and words. */
export interface SkyfieldMarkDisc {
  alpha: number;
  color: string;
  radius: number;
  stroke?: string | undefined;
  x: number;
}

/** A glyph icon tinted one color. */
export interface SkyfieldMarkIcon {
  color: string;
  size: number;
  url: string;
  x: number;
  y: number;
}

/** A run of words on a baseline. */
export interface SkyfieldMarkText {
  align: "center" | "left";
  color: string;
  font: string;
  /** Outlines the words against the sky. */
  halo?: boolean | undefined;
  letterSpacing?: string | undefined;
  /** Font size in pixels. */
  size: number;
  text: string;
  x: number;
  y: number;
}

/** What one frame of the sky is painted from. */
export interface SkyfieldPainting {
  frame: SkyfieldFrame;
  scene: SkyfieldScene;
  style: SkyfieldStyle;
}

/** What every layer needs to draw one frame. */
export interface SkyfieldPen {
  context: CanvasRenderingContext2D;
  frame: SkyfieldFrame;
  /** Scale of upright marks. */
  markScale: number;
  /** Multiplies line widths and dashes. */
  strokeScale: number;
}

/** Everything drawn in the sky at one instant. */
export interface SkyfieldScene {
  /** Aspects, eclipses and body events. */
  almanac: SkyfieldAlmanacSnapshot | undefined;
  bodies: readonly SkyfieldSceneBody[];
  /** Key of the hovered mark: `aspect:…`, `eclipse:…` or `constellation:…`. */
  highlight: string | undefined;
  sky: SkyfieldSkyFieldsFragment;
  symbols: CalendarSymbols;
}

/** A body where it stands now, mid-ease. */
export interface SkyfieldSceneBody {
  color: string;
  name: string;
  point: SkyPoint;
  radius: number;
  slug: string;
}

/** How one kind of line is stroked. */
export interface SkyfieldStroke {
  alpha: number;
  cap?: CanvasLineCap | undefined;
  color: string;
  dash?: readonly number[] | undefined;
  join?: CanvasLineJoin | undefined;
  width: number;
}

/** How the sky looks. */
export interface SkyfieldStyle {
  boundaries: boolean;
  boundaryColor: string;
  boundaryOpacity: number;
  boundaryWidth: number;
  ecliptic: boolean;
  eclipticColor: string;
  eclipticOpacity: number;
  eclipticWidth: number;
  lineColor: string;
  lineOpacity: number;
  lines: boolean;
  lineWidth: number;
  /** The interactive sky: its edge circle and Pleiades highlight. */
  mapBoundary: boolean;
  signPie: boolean;
  starScale: number;
  /** The zoomed-out tuning view. */
  tuning: boolean;
}

/** The canvas and what to paint on it. */
export interface UseSkyfieldPaintProperties extends SkyfieldPainting {
  canvasReference: Readonly<ReferenceObject<HTMLCanvasElement | null>>;
  /** Paint the whole turning disc rather than the window. */
  drift: boolean;
  /** A hidden tab paints nothing. */
  hidden: boolean;
}

/** How often glyph icons have arrived, each repainting the sky. */
export interface UseSkyfieldPaintResult {
  iconsLoaded: number;
}
