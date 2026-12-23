import type { SkyfieldSkyFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldAlmanacSnapshot } from "../../hooks/use-skyfield/skyfield.types";
import type { SkyPoint } from "./hooks/use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/** Everything drawn in the sky at one instant. */
export interface SkyfieldScene {
  /** Aspects, eclipses and body events. */
  almanac: SkyfieldAlmanacSnapshot | undefined;
  bodies: readonly SkyfieldSceneBody[];
  /** Key of the hovered mark: `aspect:…` or `constellation:…`. */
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
