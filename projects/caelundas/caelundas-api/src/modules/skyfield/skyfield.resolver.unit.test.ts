import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldCompoundAspectsService } from "./modules/skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service";
import { SkyfieldAspectsService } from "./modules/skyfield-aspects/skyfield-aspects.service";
import { SkyfieldBodiesService } from "./modules/skyfield-bodies/skyfield-bodies.service";
import { SkyfieldCatalogService } from "./modules/skyfield-catalog/skyfield-catalog.service";
import { SkyfieldColorsService } from "./modules/skyfield-colors/skyfield-colors.service";
import { SkyfieldInputService } from "./modules/skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "./modules/skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldSkyService } from "./modules/skyfield-sky/skyfield-sky.service";
import { SkyfieldAlmanacService } from "./modules/skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "./modules/skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "./modules/skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "./modules/skyfield-svg/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldOptionsService } from "./modules/skyfield-svg/modules/skyfield-options/skyfield-options.service";
import { SkyfieldProjectionService } from "./modules/skyfield-svg/modules/skyfield-projection/skyfield-projection.service";
import { SkyfieldStarsService } from "./modules/skyfield-svg/modules/skyfield-stars/skyfield-stars.service";
import { SkyfieldViewService } from "./modules/skyfield-svg/modules/skyfield-view/skyfield-view.service";
import { SkyfieldSvgService } from "./modules/skyfield-svg/skyfield-svg.service";
import { SkyfieldResolver } from "./skyfield.resolver";

/** No stars in the database; only the ecliptic is drawn. */
const EMPTY_DATABASE = [Star, Constellation, ConstellationBoundary].map(
  (entity) => ({
    provide: getRepositoryToken(entity),
    useValue: { find: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]) },
  }),
);

const PROVIDERS = [
  SkyfieldAlmanacService,
  SkyfieldAspectsService,
  SkyfieldBodiesService,
  SkyfieldCompoundAspectsService,
  SkyfieldColorsService,
  SkyfieldBoundariesService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldLinesService,
  SkyfieldOptionsService,
  SkyfieldProjectionService,
  SkyfieldSiderealTimeService,
  SkyfieldSkyService,
  SkyfieldStarsService,
  SkyfieldSvgService,
  SkyfieldViewService,
  SkyfieldCatalogService,
  ...EMPTY_DATABASE,
];

describe(SkyfieldResolver, () => {
  let resolver: SkyfieldResolver;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(SkyfieldResolver, {
      providers: PROVIDERS,
    });

    await module.get(SkyfieldCatalogService).onModuleInit();
    resolver = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldResolver, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldResolver);
  });

  it("answers the query with the service's sky", () => {
    expect.hasAssertions();

    const result = resolver.skyfield({ height: 600, width: 800 });

    expect(result.svg).toContain("<svg");
  });
});
