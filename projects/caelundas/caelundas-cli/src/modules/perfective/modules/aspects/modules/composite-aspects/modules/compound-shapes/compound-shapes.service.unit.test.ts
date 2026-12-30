import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { angleByAspect, aspects } from "../../../../aspects.constants";
import { AspectCalculationSupportService } from "../../../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { COMPOUND_PATTERNS } from "../compound-patterns/compound-patterns.constants";

import { CompoundShapesService } from "./compound-shapes.service";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";
import type { CompoundShape, ShapeBoundary } from "./compound-shapes.types";

/** The hammer alone, a shape with a focal body. */
const HAMMER = COMPOUND_PATTERNS.filter(({ name }) => name === "hammer");

/** Each shape's positions as exact longitudes, in degrees. */
const LAYOUTS: Readonly<Record<string, readonly number[]>> = {
  boomerang: [0, 60, 210, 30],
  butterfly: [0, 90, 210, 300],
  cradle: [0, 60, 120, 180],
  "grand cross": [0, 90, 180, 270],
  "grand trine": [0, 120, 240],
  hammer: [0, 90, 225],
  hexagram: [0, 60, 120, 180, 240, 300],
  hourglass: [0, 45, 180, 225],
  kite: [0, 120, 240, 180],
  "mystic rectangle": [0, 60, 180, 240],
  pentagram: [0, 72, 144, 216, 288],
  "t-square": [0, 180, 90],
  yod: [0, 60, 210],
};

/** Smaller declared shapes a larger one always holds. */
const CONTAINED: Readonly<Record<string, readonly string[]>> = {
  boomerang: ["yod"],
  "grand cross": ["t-square"],
  hexagram: ["cradle", "grand trine", "kite", "mystic rectangle"],
  kite: ["grand trine"],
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
function shapeEdges(shape: CompoundShape): AspectBodies[] {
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

  /** The shapes that form when `edges` appear at once. */
  function formed(
    shapes: readonly CompoundShape[],
    edges: AspectBodies[],
  ): ShapeBoundary<CompoundShape>[] {
    return service.detect({
      currentAspectBodies: edges,
      minute: moment.utc("2026-10-20T12:00:00.000Z"),
      previousAspectBodies: [],
      shapes,
    });
  }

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
    it.each(COMPOUND_PATTERNS.map((shape) => [shape.name, shape] as const))(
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

    it.each(COMPOUND_PATTERNS.map((shape) => [shape.name, shape] as const))(
      "joins each of the %s's edges from an earlier position to a later one",
      (_name, shape) => {
        expect(shape.edges.every(([from, to]) => from < to)).toBe(true);
      },
    );

    it.each(
      COMPOUND_PATTERNS.filter(({ size }) => size === 4).map(
        (shape) => [shape.name, shape] as const,
      ),
    )("joins every pair of the %s's four bodies", (_name, shape) => {
      const pairs = new Set(
        shape.edges.map(([from, to]) => [from, to].toSorted().join("-")),
      );

      expect(pairs.size).toBe(6);
    });

    it.each(COMPOUND_PATTERNS.map((shape) => [shape.name] as const))(
      "finds only the %s, and any shape it is built from, in its layout",
      (name) => {
        const matched = _.uniq(
          formed(COMPOUND_PATTERNS, exactEdges(LAYOUTS[name] ?? [])).map(
            ({ shape }) => shape.name,
          ),
        );

        expect(matched.toSorted()).toStrictEqual(
          [...(CONTAINED[name] ?? []), name].toSorted(),
        );
      },
    );
  });

  describe("placements", () => {
    it.each(COMPOUND_PATTERNS.map((shape) => [shape.name, shape] as const))(
      "finds a %s once, however many symmetries map it onto itself",
      (_name, shape) => {
        expect(formed([shape], shapeEdges(shape))).toHaveLength(1);
      },
    );

    it("finds a shape whose edges list their bodies in either order", () => {
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["moon", "sun"] },
        { aspect: "sesquiquadrate", bodies: ["mars", "sun"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "mars"] },
      ];

      expect(formed(HAMMER, edges)).toMatchObject([
        {
          bodies: ["mars", "moon", "sun"],
          focalBody: "mars",
          shape: { name: "hammer" },
        },
      ]);
    });

    it("finds nothing when an aspect the shape needs is absent", () => {
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["sun", "moon"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "mars"] },
        { aspect: "trine", bodies: ["moon", "mars"] },
      ];

      expect(formed(HAMMER, edges)).toStrictEqual([]);
    });

    it("finds a shape that shares bodies with another once each", () => {
      const edges: AspectBodies[] = [
        { aspect: "square", bodies: ["sun", "moon"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "mars"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "mars"] },
        { aspect: "sesquiquadrate", bodies: ["sun", "venus"] },
        { aspect: "sesquiquadrate", bodies: ["moon", "venus"] },
      ];

      expect(
        formed(HAMMER, edges).map(({ focalBody }) => focalBody),
      ).toStrictEqual(["mars", "venus"]);
    });
  });

  describe("detect", () => {
    const minute = moment.utc("2026-10-20T12:00:00.000Z");
    const [hammer] = HAMMER;
    const hammerEdges: AspectBodies[] = hammer ? shapeEdges(hammer) : [];
    const otherLegs = hammerEdges.slice(0, -1);

    it("reports a shape forming the minute its last leg arrives", () => {
      expect(
        service.detect({
          currentAspectBodies: hammerEdges,
          minute,
          previousAspectBodies: otherLegs,
          shapes: HAMMER,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun"],
          focalBody: "mars",
          phase: "forming",
          shape: hammer,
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
          shapes: HAMMER,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun"],
          focalBody: "mars",
          phase: "dissolving",
          shape: hammer,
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
          shapes: HAMMER,
        }),
      ).toStrictEqual([]);
    });

    it("gives a shape with no focal position no focal body", () => {
      const cradles = COMPOUND_PATTERNS.filter(({ name }) => name === "cradle");
      const edges = cradles.flatMap((cradle) => shapeEdges(cradle));

      expect(
        service.detect({
          currentAspectBodies: edges,
          minute,
          previousAspectBodies: edges.slice(1),
          shapes: cradles,
        }),
      ).toStrictEqual([
        {
          bodies: ["mars", "moon", "sun", "venus"],
          phase: "forming",
          shape: cradles[0],
          timestamp: minute,
        },
      ]);
    });
  });
});
