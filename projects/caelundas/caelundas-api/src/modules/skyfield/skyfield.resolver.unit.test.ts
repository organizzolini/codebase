import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NightSkyEclipticService } from "../night-sky/modules/astronomy/night-sky-ecliptic.service";
import { NightSkyProjectionService } from "../night-sky/modules/astronomy/night-sky-projection.service";
import { NightSkySiderealTimeService } from "../night-sky/modules/astronomy/night-sky-sidereal-time.service";
import { NightSkyColorsService } from "../night-sky/modules/drawing/night-sky-colors.service";
import { NightSkyLinesService } from "../night-sky/modules/drawing/night-sky-lines.service";
import { NightSkyStarsService } from "../night-sky/modules/drawing/night-sky-stars.service";
import { NightSkySvgService } from "../night-sky/modules/drawing/night-sky-svg.service";
import { NightSkyViewService } from "../night-sky/modules/drawing/night-sky-view.service";
import { NightSkyInputService } from "../night-sky/modules/options/night-sky-input.service";
import { NightSkyOptionsService } from "../night-sky/modules/options/night-sky-options.service";
import { NightSkyService } from "../night-sky/night-sky.service";

import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

/** No stars in the database; only the ecliptic is drawn. */
const EMPTY_DATABASE = {
  provide: getEntityManagerToken(),
  useValue: {
    getRepository: () => ({
      find: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
    }),
  },
};

const PROVIDERS = [
  NightSkyColorsService,
  NightSkyEclipticService,
  NightSkyInputService,
  NightSkyLinesService,
  NightSkyOptionsService,
  NightSkyProjectionService,
  NightSkySiderealTimeService,
  NightSkyStarsService,
  NightSkySvgService,
  NightSkyViewService,
  NightSkyService,
  SkyfieldService,
  EMPTY_DATABASE,
];

describe(SkyfieldResolver, () => {
  let resolver: SkyfieldResolver;
  let nightSky: NightSkyService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(SkyfieldResolver, {
      providers: PROVIDERS,
    });

    nightSky = module.get(NightSkyService);
    await nightSky.onModuleInit();
    resolver = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldResolver, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldResolver);
  });

  it("answers the query with the same sky nightSky answers", () => {
    expect.hasAssertions();

    const input = { height: 600, width: 800 };
    const sky = resolver.skyfield(input);

    expect(sky.svg).toContain("<svg");
    expect(sky).toStrictEqual(nightSky.build(input));
  });
});
