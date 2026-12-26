import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProbeExpressionsService } from "../probe-points/modules/probe-expressions/probe-expressions.service";
import { ProbeExpressionError } from "../probe-points/probe-points.constants";

import { PlaceAxesService } from "./place-axes.service";

const PROVIDERS = [ProbeExpressionsService];

describe(PlaceAxesService, () => {
  let service: PlaceAxesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PlaceAxesService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PlaceAxesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(PlaceAxesService);
  });

  describe("axisFrame", () => {
    it("points from the negative pole to the positive, scaled by their separation", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });
      const frame = instance.axisFrame([1, 0], [0, 1]);

      expect(frame?.separation).toBeCloseTo(Math.SQRT2, 12);
      expect(frame?.direction[0]).toBeCloseTo(Math.SQRT1_2, 12);
      expect(frame?.direction[1]).toBeCloseTo(-Math.SQRT1_2, 12);
    });

    it("is null when the poles coincide", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });

      expect(instance.axisFrame([1, 0], [1, 0])).toBeNull();
      expect(instance.axisFrame([1, 0], [1, 0.0005])).toBeNull();
    });

    it("refuses poles under five hundredths apart and keeps those just over", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });

      expect(
        instance.axisFrame([1, 0], [Math.cos(0.04), Math.sin(0.04)]),
      ).toBeNull();
      expect(
        instance.axisFrame([1, 0], [Math.cos(0.06), Math.sin(0.06)]),
      ).not.toBeNull();
    });

    it("scales coordinates by the separation, so close poles widen the range", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });
      const frame = instance.axisFrame([1, 0], [Math.cos(0.1), Math.sin(0.1)]);

      expect(frame).not.toBeNull();

      if (frame === null) {
        return;
      }

      expect(instance.coordinateOf([0, 1], frame)).toBeCloseTo(-19.97, 1);
    });
  });

  describe("coordinateOf", () => {
    it("puts the poles at plus and minus one and the midpoint at zero", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });
      const frame = instance.axisFrame([1, 0, 0], [0, 1, 0]);

      expect(frame).not.toBeNull();

      if (frame === null) {
        return;
      }

      expect(instance.coordinateOf([1, 0, 0], frame)).toBeCloseTo(1, 12);
      expect(instance.coordinateOf([0, 1, 0], frame)).toBeCloseTo(-1, 12);
      expect(instance.coordinateOf([1, 1, 0], frame)).toBeCloseTo(0, 12);
      expect(instance.coordinateOf([0, 0, 1], frame)).toBeCloseTo(0, 12);
    });

    it("ignores the length of the vector", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });
      const frame = instance.axisFrame([1, 0, 0], [0, 1, 0]);

      if (frame === null) {
        return;
      }

      expect(instance.coordinateOf([30, 0, 0], frame)).toBeCloseTo(1, 12);
    });

    it("places the zero vector at zero", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });
      const frame = instance.axisFrame([1, 0, 0], [0, 1, 0]);

      if (frame === null) {
        return;
      }

      expect(instance.coordinateOf([0, 0, 0], frame)).toBe(0);
    });
  });

  describe("summarize", () => {
    it("gives the extremes, mean and standard deviation", async () => {
      const { instance } = await buildTestingModule(PlaceAxesService, {
        providers: PROVIDERS,
      });

      expect(instance.summarize([1, 2, 3, 4])).toStrictEqual({
        maximum: 4,
        mean: 2.5,
        minimum: 1,
        spread: Math.sqrt(1.25),
      });
      expect(instance.summarize([0.5])).toStrictEqual({
        maximum: 0.5,
        mean: 0.5,
        minimum: 0.5,
        spread: 0,
      });
    });
  });

  describe("parseAxis", () => {
    it("reads a name and two probe expressions", () => {
      expect(service.parseAxis("size=big#adj#0 vs small#adj#0")).toStrictEqual({
        name: "size",
        negative: [{ sense: "small#adj#0", weight: 1 }],
        positive: [{ sense: "big#adj#0", weight: 1 }],
      });
      expect(service.parseAxis("age=a + 2*b vs c - d")).toStrictEqual({
        name: "age",
        negative: [
          { sense: "c", weight: 1 },
          { sense: "d", weight: -1 },
        ],
        positive: [
          { sense: "a", weight: 1 },
          { sense: "b", weight: 2 },
        ],
      });
    });

    it.each(["a vs b", "=a vs b", "x=a b", "x=a", "x=a vs", "x=vs b"])(
      "refuses %s, which misses a name, a pole or the divider",
      (text) => {
        expect(() => service.parseAxis(text)).toThrow(ProbeExpressionError);
      },
    );
  });
});
