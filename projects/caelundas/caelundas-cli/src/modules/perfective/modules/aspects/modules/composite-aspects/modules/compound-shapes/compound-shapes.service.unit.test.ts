import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { angleByAspect, aspects } from "../../../../aspects.constants";
import { AspectCalculationSupportService } from "../../../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { POLYGRAM_ASPECTS } from "../polygram-aspects/polygram-aspects.constants";
import { QUADRUPLE_SHAPES } from "../quadruple-aspects/quadruple-aspects.constants";
import { TRIPLE_SHAPES } from "../triple-aspects/triple-aspects.constants";

import { CompoundShapesService } from "./compound-shapes.service";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";
import type { CompoundShape } from "./compound-shapes.types";

/** Every declared shape, whichever family declares it. */
const SHAPES: readonly CompoundShape<string>[] = [
  ...TRIPLE_SHAPES,
  ...QUADRUPLE_SHAPES,
  ...POLYGRAM_ASPECTS.map(({ shape }) => shape),
];

/** Each shape's positions as exact longitudes, in degrees. */
const LAYOUTS: Readonly<Record<string, readonly number[]>> = {
  boomerang: [0, 60, 210, 30],
  butterfly: [0, 90, 210, 300],
  cradle: [0, 60, 120, 180],
  hammer: [0, 90, 225],
  hexagram: [0, 60, 120, 180, 240, 300],
  hourglass: [0, 45, 180, 225],
  "mystic rectangle": [0, 60, 180, 240],
  pentagram: [0, 72, 144, 216, 288],
};

/** Smaller declared shapes a larger one always holds. */
const CONTAINED: Readonly<Record<string, readonly string[]>> = {
  hexagram: ["cradle", "mystic rectangle"],
};

const BODIES: readonly Body[] = [
  "sun",
  "moon",
  "mars",
  "venus",
  "jupiter",
  "saturn",
];

/** Every exact aspect among bodies placed at `longitudes`, in either order. */
function exactEdges(longitudes: readonly number[]): AspectBodies[] {
  const edges: AspectBodies[] = [];
  for (const [first, firstLongitude] of longitudes.entries()) {
    for (const [second, secondLongitude] of longitudes.entries()) {
      const firstBody = BODIES[first];
      const secondBody = BODIES[second];
      const aspect = aspects.find(
        (candidate) =>
          angleByAspect[candidate] ===
          separation(firstLongitude, secondLongitude),
      );
      if (second > first && firstBody && secondBody && aspect) {
        edges.push({ aspect, bodies: [secondBody, firstBody] });
      }
    }
  }
  return edges;
}

/** The shorter way round between two longitudes. */
function separation(first: number, second: number): number {
  const difference = Math.abs(first - second) % 360;
  return Math.min(difference, 360 - difference);
}

/** A shape's own edges, its positions filled by `BODIES` in order. */
function shapeEdges(shape: CompoundShape<string>): AspectBodies[] {
  return shape.edges.flatMap(([from, to, aspect]) => {
    const first = BODIES[from];
    const second = BODIES[to];
    return first && second ? [{ aspect, bodies: [first, second] }] : [];
  });
}

describe(CompoundShapesService, () => {
  let service: CompoundShapesService;

  const testingModuleOptions = {
    providers: [AspectGraphService, AspectCalculationSupportService],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      CompoundShapesService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CompoundShapesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(CompoundShapesService);
  });

  describe("declared shapes", () => {
    it.each(SHAPES.map((shape) => [shape.name, shape] as const))(
      "places the %s's every aspect at its exact angle",
      (name, shape) => {
        const layout = LAYOUTS[name] ?? [];

        expect(layout).toHaveLength(shape.size);
        expect(
          shape.edges.map(([from, to, aspect]) => [
            aspect,
            separation(layout[from] ?? Number.NaN, layout[to] ?? Number.NaN),
          ]),
        ).toStrictEqual(
          shape.edges.map((edge) => [edge[2], angleByAspect[edge[2]]]),
        );
      },
    );

    it.each(SHAPES.map((shape) => [shape.name, shape] as const))(
      "joins each of the %s's edges from an earlier position to a later one",
      (_name, shape) => {
        expect(shape.edges.every(([from, to]) => from < to)).toBe(true);
      },
    );

    it.each(QUADRUPLE_SHAPES.map((shape) => [shape.name, shape] as const))(
      "joins every pair of the %s's four bodies",
      (_name, shape) => {
        const pairs = new Set(
          shape.edges.map(([from, to]) => [from, to].toSorted().join("-")),
        );

        expect(pairs.size).toBe(6);
      },
    );

    it.each(SHAPES.map((shape) => [shape.name] as const))(
      "finds only the %s, and any shape it is built from, in its layout",
      (name) => {
        const edges = exactEdges(LAYOUTS[name] ?? []);
        const matched = SHAPES.filter(
          (shape) => service.matchShape(shape, edges).length > 0,
        ).map((shape) => shape.name);

        expect(matched).toStrictEqual([...(CONTAINED[name] ?? []), name]);
      },
    );
  });

  describe("matchShape", () => {
    it.each(SHAPES.map((shape) => [shape.name, shape] as const))(
      "finds a %s once, however many symmetries map it onto itself",
      (_name, shape) => {
        expect(service.matchShape(shape, shapeEdges(shape))).toHaveLength(1);
      },
    );

    it("finds a shape whose edges list their bodies in either order", () => {
      const [hammer] = TRIPLE_SHAPES;
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["moon", "sun"] },
        { aspect: "sesquiquadrate", bodies: ["mars", "sun"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "mars"] },
      ];

      const placements = hammer ? service.matchShape(hammer, edges) : [];

      expect(placements.map((placement) => placement.toSorted())).toStrictEqual(
        [["mars", "moon", "sun"]],
      );
      expect(placements[0]?.[hammer?.focal ?? 0]).toBe("mars");
    });

    it("finds nothing when an aspect the shape needs is absent", () => {
      const [hammer] = TRIPLE_SHAPES;
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["sun", "moon"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "mars"] },
        { aspect: "trine", bodies: ["moon", "mars"] },
      ];

      expect(hammer && service.matchShape(hammer, edges)).toStrictEqual([]);
    });

    it("finds a shape that shares bodies with another once each", () => {
      const [hammer] = TRIPLE_SHAPES;
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["sun", "moon"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "mars"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "mars"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "venus"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "venus"] },
      ];

      expect(
        hammer?.focal === undefined
          ? []
          : service
              .matchShape(hammer, edges)
              .map((placement) => placement[hammer.focal ?? 0]),
      ).toStrictEqual(["mars", "venus"]);
    });
  });

  describe("detect", () => {
    const minute = moment.utc("2026-10-20T12:00:00.000Z");
    const [hammer] = TRIPLE_SHAPES;
    const hammerEdges: AspectBodies[] = hammer ? shapeEdges(hammer) : [];
    const otherLegs = hammerEdges.slice(0, -1);

    it("reports a shape forming the minute its last leg arrives", () => {
      expect(
        service.detect({
          currentAspectBodies: hammerEdges,
          minute,
          previousAspectBodies: otherLegs,
          shapes: TRIPLE_SHAPES,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun"],
          focalBody: "mars",
          name: "hammer",
          phase: "forming",
          timestamp: minute,
        },
      ]);
    });

    it("reports a shape dissolving the minute a leg leaves", () => {
      expect(
        service.detect({
          currentAspectBodies: otherLegs,
          minute,
          previousAspectBodies: hammerEdges,
          shapes: TRIPLE_SHAPES,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun"],
          focalBody: "mars",
          name: "hammer",
          phase: "dissolving",
          timestamp: minute,
        },
      ]);
    });

    it("reports nothing while a shape holds in both snapshots", () => {
      expect(
        service.detect({
          currentAspectBodies: hammerEdges,
          minute,
          previousAspectBodies: hammerEdges,
          shapes: TRIPLE_SHAPES,
        }),
      ).toStrictEqual([]);
    });

    it("gives a shape with no focal position no focal body", () => {
      const cradle = QUADRUPLE_SHAPES.find((shape) => shape.name === "cradle");
      const edges = cradle ? shapeEdges(cradle) : [];

      expect(
        service.detect({
          currentAspectBodies: edges,
          minute,
          previousAspectBodies: edges.slice(1),
          shapes: QUADRUPLE_SHAPES,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun", "venus"],
          name: "cradle",
          phase: "forming",
          timestamp: minute,
        },
      ]);
    });
  });
});
