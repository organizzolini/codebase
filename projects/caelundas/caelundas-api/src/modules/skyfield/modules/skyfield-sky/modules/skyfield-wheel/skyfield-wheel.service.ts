import { Injectable } from "@nestjs/common";

import { SkyfieldEclipticService } from "../skyfield-ecliptic/skyfield-ecliptic.service";

import {
  HEXADECAN_HALF_LATITUDE_DEGREES,
  SOLAR_APSIDES,
  SOLAR_APSIS_LATITUDE_DEGREES,
  WHEEL_LABEL_LATITUDE_DEGREES,
  WHEEL_OF_THE_YEAR_DIVISIONS,
  WHEEL_PARTS_OF_ALL,
  WHEEL_SEASON_LABEL_LATITUDE_DEGREES,
} from "./skyfield-wheel.constants";

import type { SkyfieldSkyEntity } from "../../skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Places the Wheel of the Year along the ecliptic: its divisions, seasons and solar apsides.
 */
@Injectable()
export class SkyfieldWheelService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldEclipticService: SkyfieldEclipticService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The divisions asked for, each with its spoke and label place. */
  private buildDivisions(
    wanted: ReadonlySet<string>,
    pie: boolean,
  ): GraphQLData<SkyfieldSkyEntity>["wheelDivisions"] {
    return WHEEL_OF_THE_YEAR_DIVISIONS.filter(({ kind }) =>
      wanted.has(`${kind}s`),
    ).map(({ color, kind, longitudeDegrees, name, slug }) => ({
      color,
      kind,
      labelPoint: this.skyfieldEclipticService.toPoint(
        longitudeDegrees,
        WHEEL_LABEL_LATITUDE_DEGREES,
      ),
      name,
      points: this.skyfieldEclipticService.buildDivision(longitudeDegrees, pie),
      slug,
    }));
  }

  /** Each season's name, midway through its quarter. */
  private buildSeasonLabels(
    activeSeason: string | undefined,
  ): GraphQLData<SkyfieldSkyEntity>["seasonLabels"] {
    return WHEEL_OF_THE_YEAR_DIVISIONS.flatMap(
      ({ color, longitudeDegrees, seasonName, slug }) =>
        seasonName === undefined
          ? []
          : [
              {
                color,
                isActive: activeSeason === slug,
                name: seasonName,
                point: this.skyfieldEclipticService.toPoint(
                  longitudeDegrees + 45,
                  WHEEL_SEASON_LABEL_LATITUDE_DEGREES,
                ),
                slug,
              },
            ],
    );
  }

  // 🌎 Public Methods

  /**
   * The parts asked for: `quarters`, `eighths`, `hexadecans`, `intervals`, `helios`, or a season.
   */
  public build(
    parts: ReadonlySet<string>,
    pie: boolean,
  ): Pick<
    GraphQLData<SkyfieldSkyEntity>,
    | "activeSeasonArc"
    | "hexadecans"
    | "seasonLabels"
    | "solarApsides"
    | "wheelDivisions"
  > {
    const season = WHEEL_OF_THE_YEAR_DIVISIONS.find(
      ({ seasonName, slug }) => seasonName !== undefined && parts.has(slug),
    );
    const wanted = new Set([
      ...parts,
      ...(parts.has("all") ? WHEEL_PARTS_OF_ALL : []),
      ...(season === undefined ? [] : ["quarters"]),
    ]);

    return {
      activeSeasonArc: season && {
        color: season.color,
        points: this.skyfieldEclipticService.buildArc(
          season.longitudeDegrees,
          90,
        ),
      },
      hexadecans: wanted.has("hexadecans")
        ? Array.from({ length: 8 }, (_, index) =>
            this.skyfieldEclipticService.buildTick(
              22.5 + index * 45,
              HEXADECAN_HALF_LATITUDE_DEGREES,
            ),
          )
        : [],
      seasonLabels: wanted.has("intervals")
        ? this.buildSeasonLabels(season?.slug)
        : [],
      solarApsides: wanted.has("helios")
        ? SOLAR_APSIDES.map(({ color, longitudeDegrees, name, slug }) => ({
            color,
            name,
            point: this.skyfieldEclipticService.toPoint(
              longitudeDegrees,
              SOLAR_APSIS_LATITUDE_DEGREES,
            ),
            slug,
          }))
        : [],
      wheelDivisions: this.buildDivisions(wanted, pie),
    };
  }
}
