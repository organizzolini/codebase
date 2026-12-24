import { Injectable } from "@nestjs/common";

import { SKYFIELD_CACHE_SIZE } from "../../skyfield.constants";
import { SkyfieldBodiesService } from "../skyfield-bodies/skyfield-bodies.service";
import { SkyfieldCatalogService } from "../skyfield-catalog/skyfield-catalog.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";

import { SkyfieldEclipticService } from "./modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldWheelService } from "./modules/skyfield-wheel/skyfield-wheel.service";

import type { SkyfieldEntity } from "../../skyfield.entities";
import type { SkyfieldInput } from "../skyfield-input/skyfield-input.entities";
import type { ParsedSkyfieldInput } from "../skyfield-input/skyfield-input.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Answers each query with its sky, from the catalog and the query's moment.
 */
@Injectable()
export class SkyfieldSkyService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldBodiesService: SkyfieldBodiesService,
    private readonly skyfieldCatalogService: SkyfieldCatalogService,
    private readonly skyfieldEclipticService: SkyfieldEclipticService,
    private readonly skyfieldInputService: SkyfieldInputService,
    private readonly skyfieldSiderealTimeService: SkyfieldSiderealTimeService,
    private readonly skyfieldWheelService: SkyfieldWheelService,
  ) {}

  // 🔐 Private Fields

  /** Built skies by parsed input, least recently used first. */
  private readonly cache = new Map<string, GraphQLData<SkyfieldEntity>>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the sky of a parsed input. */
  private build({
    bodies,
    constellations,
    faintestMagnitude,
    longitudeDegrees,
    showStars,
    signPie,
    signs,
    time,
    wheel,
  }: ParsedSkyfieldInput): GraphQLData<SkyfieldEntity> {
    const { catalog } = this.skyfieldCatalogService;
    const selectedConstellations =
      this.skyfieldInputService.selectConstellations(
        catalog.constellations,
        constellations,
      );
    const selected = new Set(selectedConstellations);

    return {
      bodies: this.skyfieldBodiesService.compute(time, bodies),
      constellations: catalog.constellations,
      namedStars: catalog.namedStars,
      sky: {
        ...this.skyfieldEclipticService.build(new Set(signs), signPie),
        ...this.skyfieldWheelService.build(new Set(wheel), signPie),
        constellationBoundaries: catalog.boundaries,
        constellationSegments: catalog.segments.filter(({ designation }) =>
          selected.has(designation),
        ),
        localSiderealDegrees: this.skyfieldSiderealTimeService.localDegrees(
          time,
          longitudeDegrees,
        ),
        selectedConstellations,
        stars: showStars
          ? catalog.stars.filter(
              ({ magnitude }) => magnitude <= faintestMagnitude,
            )
          : [],
      },
    };
  }

  // 🌎 Public Methods

  /**
   * The sky a query asks for, from the cache when it was asked for before.
   */
  public findSkyfield(
    input: GraphQLData<SkyfieldInput>,
  ): GraphQLData<SkyfieldEntity> {
    const parsed = this.skyfieldInputService.parse(input);
    const key = JSON.stringify(parsed);
    const skyfield = this.cache.get(key) ?? this.build(parsed);

    this.cache.delete(key);
    this.cache.set(key, skyfield);

    if (this.cache.size > SKYFIELD_CACHE_SIZE) {
      this.cache.delete(this.cache.keys().next().value ?? key);
    }

    return skyfield;
  }
}
