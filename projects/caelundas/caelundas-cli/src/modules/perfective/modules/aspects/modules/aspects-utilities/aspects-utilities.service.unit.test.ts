import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import {
  majorAspects,
  TRACKED_PARTNERS_BY_BODY,
} from "../../aspects.constants";

import { AspectsUtilitiesService } from "./aspects-utilities.service";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  AspectPhase,
  BodyLongitudesWindow,
} from "../../aspects.types";

type LongitudeWindow = readonly [
  previous: number,
  current: number,
  next: number,
];

describe(AspectsUtilitiesService, () => {
  let service: AspectsUtilitiesService;

  const testingModuleOptions = { providers: [MathService] };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      AspectsUtilitiesService,
      testingModuleOptions,
    );

    service = instance;
  });

  const detect = (args: {
    aspects: Aspect[];
    body1: LongitudeWindow;
    body2: LongitudeWindow;
  }): AspectPhase | null => {
    const { aspects, body1, body2 } = args;
    const windowOf = (longitudes: LongitudeWindow): BodyLongitudesWindow => ({
      current: longitudes[1],
      next: longitudes[2],
      previous: longitudes[0],
    });
    return (
      service.findAspectPhase({
        aspects,
        body1LongitudesWindow: windowOf(body1),
        body2LongitudesWindow: windowOf(body2),
      })?.phase ?? null
    );
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AspectsUtilitiesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(AspectsUtilitiesService);
  });

  describe("isAspectName", () => {
    it.each(["conjunct", "trine", "quincunx", "quintile"])(
      "recognizes %s",
      (name) => {
        expect(service.isAspectName(name)).toBe(true);
      },
    );

    it("rejects a name that is no aspect", () => {
      expect(service.isAspectName("not-an-aspect")).toBe(false);
    });
  });

  describe("isAspect", () => {
    it.each([
      { angle: 5, aspect: "conjunct", expected: true },
      { angle: 10, aspect: "conjunct", expected: false },
      { angle: 57, aspect: "sextile", expected: true },
      { angle: 85, aspect: "square", expected: true },
      { angle: 115, aspect: "trine", expected: true },
      { angle: 175, aspect: "opposite", expected: true },
    ] as const)(
      "says whether $angle° is within the $aspect orb: $expected",
      ({ angle, aspect, expected }) => {
        expect(
          service.isAspect({
            aspect,
            longitudeBody1: 350,
            longitudeBody2: 350 + angle,
          }),
        ).toBe(expected);
      },
    );
  });

  describe("getActiveAspectBodies", () => {
    const minute = moment.utc("2026-10-01T04:00:00Z");
    const steady = (longitude: number): BodyLongitudesWindow => ({
      current: longitude,
      next: longitude,
      previous: longitude,
    });
    const longitudes: Partial<Record<Body, BodyLongitudesWindow>> = {
      mars: steady(140),
      mercury: { current: 231, next: 231.1, previous: 229 },
      pluto: steady(323),
    };
    const getLongitudesWindow = ({
      body,
    }: {
      body: Body;
    }): BodyLongitudesWindow => longitudes[body] ?? steady(0);

    it("lists each pair held in an aspect across the previous and current minute", () => {
      const active = service.getActiveAspectBodies({
        aspects: ["conjunct", "opposite", "square"],
        bodies: ["mars", "mercury", "pluto"],
        getLongitudesWindow,
        minute,
      });

      expect(active).toStrictEqual([
        { aspect: "square", bodies: ["mars", "mercury"] },
        { aspect: "opposite", bodies: ["mars", "pluto"] },
        { aspect: "square", bodies: ["mercury", "pluto"] },
      ]);
    });

    it("samples the minute before and after the one it is given", () => {
      const sampled = new Set<string>();

      service.getActiveAspectBodies({
        aspects: ["opposite"],
        bodies: ["mars", "sun"],
        getLongitudesWindow: (window) => {
          for (const sample of [
            window.previousMinute,
            window.minute,
            window.nextMinute,
          ]) {
            sampled.add(sample.toISOString());
          }
          return steady(0);
        },
        minute,
      });

      expect([...sampled]).toStrictEqual([
        "2026-10-01T03:59:00.000Z",
        "2026-10-01T04:00:00.000Z",
        "2026-10-01T04:01:00.000Z",
      ]);
    });

    it("leaves out a pair that only enters orb at this minute", () => {
      const active = service.getActiveAspectBodies({
        aspects: ["opposite"],
        bodies: ["sun", "pluto"],
        getLongitudesWindow: ({ body }) =>
          body === "sun"
            ? { current: 135.1, next: 135.2, previous: 134.9 }
            : getLongitudesWindow({ body }),
        minute,
      });

      expect(active).toStrictEqual([]);
    });

    it("keeps a pair that leaves orb after this minute, for the sweep to dissolve", () => {
      const active = service.getActiveAspectBodies({
        aspects: ["opposite"],
        bodies: ["sun", "pluto"],
        getLongitudesWindow: ({ body }) =>
          body === "sun"
            ? { current: 135.1, next: 134.9, previous: 135.2 }
            : getLongitudesWindow({ body }),
        minute,
      });

      expect(active).toStrictEqual([
        { aspect: "opposite", bodies: ["sun", "pluto"] },
      ]);
    });

    it("only considers the aspects it is given", () => {
      const active = service.getActiveAspectBodies({
        aspects: ["trine"],
        bodies: ["mars", "pluto"],
        getLongitudesWindow,
        minute,
      });

      expect(active).toStrictEqual([]);
    });
  });

  describe("findAspectPhase", () => {
    it("names the aspect it finds, out of all it is asked about", () => {
      expect(
        service.findAspectPhase({
          aspects: majorAspects,
          body1LongitudesWindow: { current: 0, next: 0, previous: 0 },
          body2LongitudesWindow: { current: 173, next: 175, previous: 171 },
        }),
      ).toStrictEqual({ aspect: "opposite", phase: "forming" });
    });
  });

  describe("findAspectPhase opposition perfection", () => {
    it("is perfective when the separation crosses 180°", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [179.8, 180.1, 180.4],
        }),
      ).toBe("perfective");
    });

    it("is perfective when the separation crosses 180° from the other side", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [180.3, 179.9, 179.5],
        }),
      ).toBe("perfective");
    });

    it("is perfective when the crossing straddles 0° Aries", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [359.9, 0.1, 0.3],
          body2: [180, 180, 180],
        }),
      ).toBe("perfective");
    });

    it("is perfective once when the separation lands exactly on 180°", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [179.9, 180, 180.1],
        }),
      ).toBe("perfective");
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [180, 180.1, 180.2],
        }),
      ).toBeNull();
    });

    it("is perfective among all major aspects", () => {
      expect(
        detect({
          aspects: [...majorAspects],
          body1: [100, 100, 100],
          body2: [279.9, 280.1, 280.3],
        }),
      ).toBe("perfective");
    });

    it("is not perfective while approaching 180° without crossing", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [178, 178.5, 179],
        }),
      ).toBeNull();
    });

    it("is not perfective at a near-miss opposition that turns back", () => {
      expect(
        detect({
          aspects: ["opposite"],
          body1: [0, 0, 0],
          body2: [177.9, 178, 177.9],
        }),
      ).toBeNull();
    });
  });

  describe("findAspectPhase conjunction perfection", () => {
    it("is perfective when the bodies pass each other", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [99.8, 100.1, 100.4],
          body2: [100, 100, 100],
        }),
      ).toBe("perfective");
    });

    it("is perfective when the bodies meet across 0° Aries", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [359.9, 0.1, 0.3],
          body2: [0, 0, 0],
        }),
      ).toBe("perfective");
    });

    it("is not perfective at a separation maximum inside the orb", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [105, 105.2, 105],
          body2: [100, 100, 100],
        }),
      ).toBeNull();
    });

    it("is not perfective at a near-miss minimum that never reaches 0°", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [107.9, 107.8, 107.9],
          body2: [100, 100, 100],
        }),
      ).toBeNull();
    });

    it("still forms and dissolves around a tangent near miss", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [108.1, 107.95, 107.9],
          body2: [100, 100, 100],
        }),
      ).toBe("forming");
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [107.9, 107.95, 108.1],
          body2: [100, 100, 100],
        }),
      ).toBe("dissolving");
    });

    it("is not a conjunction when the bodies are opposite, outside the conjunction orb", () => {
      expect(
        detect({
          aspects: ["conjunct"],
          body1: [0, 0, 0],
          body2: [179.9, 180.1, 180.3],
        }),
      ).toBeNull();
    });
  });

  describe("tracked aspect pairs", () => {
    /** Each pair once in each order, as the partner lookup holds it. */
    const orderedPairs = [...TRACKED_PARTNERS_BY_BODY].flatMap(
      ([body1, partners]) =>
        [...partners].map((body2): [Body, Body] => [body1, body2]),
    );

    it("lists exactly 1,063 unique unordered pairs", () => {
      const keys = new Set(
        orderedPairs.map((pair) => pair.toSorted().join("|")),
      );

      expect(orderedPairs).toHaveLength(2 * 1063);
      expect(keys.size).toBe(1063);
    });

    it("is symmetric under swapping the bodies", () => {
      for (const [body1, body2] of orderedPairs) {
        expect(AspectsUtilitiesService.isTrackedAspectPair(body1, body2)).toBe(
          true,
        );
        expect(AspectsUtilitiesService.isTrackedAspectPair(body2, body1)).toBe(
          true,
        );
      }
    });

    it.each([
      ["sun", "galactic center", true],
      ["mars", "mars north node", true],
      ["ceres", "lilith", true],
      ["galactic center", "mars north node", false],
      ["ceres", "galactic center", false],
      ["sun", "south lunar node", false],
      ["ceres", "lunar perigee", false],
      ["lilith", "north lunar node", false],
    ] as const)("pairs %s with %s: %s", (body1, body2, expected) => {
      expect(AspectsUtilitiesService.isTrackedAspectPair(body1, body2)).toBe(
        expected,
      );
      expect(AspectsUtilitiesService.isTrackedAspectPair(body2, body1)).toBe(
        expected,
      );
    });

    it("scans only tracked pairs", () => {
      const pairs = AspectsUtilitiesService.scanUniqueBodyPairs({
        bodies: ["sun", "ceres", "galactic center", "mars north node"],
        getValue: ({ body1, body2 }) => [body1, body2],
      });

      expect(pairs).toStrictEqual([
        ["sun", "ceres"],
        ["sun", "galactic center"],
        ["sun", "mars north node"],
      ]);
    });
  });
});
