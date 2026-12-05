import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Constellation, Star } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldEclipticService } from "./modules/astronomy/skyfield-ecliptic.service";
import { SkyfieldProjectionService } from "./modules/astronomy/skyfield-projection.service";
import { SkyfieldSiderealTimeService } from "./modules/astronomy/skyfield-sidereal-time.service";
import { SkyfieldColorsService } from "./modules/drawing/skyfield-colors.service";
import { SkyfieldLinesService } from "./modules/drawing/skyfield-lines.service";
import { SkyfieldStarsService } from "./modules/drawing/skyfield-stars.service";
import { SkyfieldSvgService } from "./modules/drawing/skyfield-svg.service";
import { SkyfieldViewService } from "./modules/drawing/skyfield-view.service";
import { SkyfieldInputService } from "./modules/options/skyfield-input.service";
import { SkyfieldOptionsService } from "./modules/options/skyfield-options.service";
import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

/** No stars in the database; only the ecliptic is drawn. */
const EMPTY_DATABASE = [Star, Constellation].map((entity) => ({
  provide: getRepositoryToken(entity),
  useValue: { find: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]) },
}));

const PROVIDERS = [
  SkyfieldColorsService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldLinesService,
  SkyfieldOptionsService,
  SkyfieldProjectionService,
  SkyfieldSiderealTimeService,
  SkyfieldStarsService,
  SkyfieldSvgService,
  SkyfieldViewService,
  SkyfieldService,
  ...EMPTY_DATABASE,
];

describe(SkyfieldResolver, () => {
  let resolver: SkyfieldResolver;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(SkyfieldResolver, {
      providers: PROVIDERS,
    });

    await module.get(SkyfieldService).onModuleInit();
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

    expect(resolver.skyfield({ height: 600, width: 800 }).svg).toContain(
      "<svg",
    );
  });

  it("answers the deprecated alias with the same sky", () => {
    expect.hasAssertions();

    const input = { height: 600, width: 800 };

    expect(resolver.legacy(input)).toStrictEqual(resolver.skyfield(input));
  });
});
