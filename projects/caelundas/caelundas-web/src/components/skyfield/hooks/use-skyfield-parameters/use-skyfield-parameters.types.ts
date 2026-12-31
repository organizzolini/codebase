import type {
  SkyfieldPole,
  SkyfieldProjectionName,
} from "../use-skyfield/skyfield.types";

// 🏷️ Types

/**
 * Skyfield backdrop URL parameters, which search validation keeps.
 */
export interface SkyfieldParameters {
  skyfield?: SkySearchValue | undefined;
  "skyfield.altBottom"?: SkySearchValue | undefined;
  "skyfield.bottom"?: SkySearchValue | undefined;
  "skyfield.boundaries"?: SkySearchValue | undefined;
  "skyfield.boundaryColor"?: SkySearchValue | undefined;
  "skyfield.boundaryOpacity"?: SkySearchValue | undefined;
  "skyfield.boundaryWidth"?: SkySearchValue | undefined;
  "skyfield.constellationCards"?: SkySearchValue | undefined;
  "skyfield.constellations"?: SkySearchValue | undefined;
  "skyfield.debug"?: SkySearchValue | undefined;
  "skyfield.ecliptic"?: SkySearchValue | undefined;
  "skyfield.eclipticColor"?: SkySearchValue | undefined;
  "skyfield.eclipticOpacity"?: SkySearchValue | undefined;
  "skyfield.eclipticWidth"?: SkySearchValue | undefined;
  "skyfield.focus"?: SkySearchValue | undefined;
  "skyfield.lat"?: SkySearchValue | undefined;
  "skyfield.lineColor"?: SkySearchValue | undefined;
  "skyfield.lineOpacity"?: SkySearchValue | undefined;
  "skyfield.lines"?: SkySearchValue | undefined;
  "skyfield.lineWidth"?: SkySearchValue | undefined;
  "skyfield.lon"?: SkySearchValue | undefined;
  "skyfield.maxMag"?: SkySearchValue | undefined;
  "skyfield.opacity"?: SkySearchValue | undefined;
  "skyfield.pixelsPerSecond"?: SkySearchValue | undefined;
  "skyfield.pole"?: SkyfieldPole | undefined;
  "skyfield.projection"?: SkyfieldProjectionName | undefined;
  "skyfield.signPie"?: SkySearchValue | undefined;
  "skyfield.standardParallel"?: SkySearchValue | undefined;
  "skyfield.starCards"?: SkySearchValue | undefined;
  "skyfield.stars"?: SkySearchValue | undefined;
  "skyfield.starScale"?: SkySearchValue | undefined;
  "skyfield.top"?: SkySearchValue | undefined;
  "skyfield.vFov"?: SkySearchValue | undefined;
}

/**
 * A skyfield key's value as the router read it.
 */
export type SkySearchValue = boolean | number | string;

/**
 * What the skyfield controls write to the link.
 */
export interface UseSkyfieldParametersResult {
  /**
   * Writes a change to the link's skyfield keys, replacing the history entry; a
   * key set to undefined is removed.
   */
  change: (next: Partial<SkyfieldParameters>) => void;
}
