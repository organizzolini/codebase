import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { ANGELIC_CHOIR_SPHERE_SEEDS } from "./christianity.constants";
import { ChristianityService } from "./christianity.service";
import { ANGELIC_CHOIR_SEEDS } from "./modules/angelic-choir/angelic-choir.constants";
import { SIN_SEEDS } from "./modules/sin/sin.constants";
import { VIRTUE_SEEDS } from "./modules/virtue/virtue.constants";

const moduleOptions = { mocks: [SubjectService] };

describe(ChristianityService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ChristianityService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ChristianityService);
  });

  it("pairs each of the seven sins with a different virtue", () => {
    const virtueNames = new Set(VIRTUE_SEEDS.map((seed) => seed.name));

    expect(SIN_SEEDS).toHaveLength(7);
    expect(new Set(SIN_SEEDS.map((seed) => seed.virtue)).size).toBe(7);

    for (const seed of SIN_SEEDS) {
      expect(virtueNames.has(seed.virtue)).toBe(true);
    }
  });

  it("puts every choir in a seeded sphere, three to a sphere, ordered 9 to 1", () => {
    const sphereNames = ANGELIC_CHOIR_SPHERE_SEEDS.map((seed) => seed.name);

    expect(ANGELIC_CHOIR_SEEDS.map((seed) => seed.rank)).toStrictEqual([
      9, 8, 7, 6, 5, 4, 3, 2, 1,
    ]);

    for (const sphereName of sphereNames) {
      expect(
        ANGELIC_CHOIR_SEEDS.filter(
          (seed) => seed.angelicChoirSphere === sphereName,
        ),
      ).toHaveLength(3);
    }
  });
});
