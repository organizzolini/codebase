import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldLinesService } from "./skyfield-lines.service";

describe(SkyfieldLinesService, () => {
  let service: SkyfieldLinesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldLinesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldLinesService);

    expect(instance).toBeInstanceOf(SkyfieldLinesService);
  });

  describe("traceSegment", () => {
    it("runs from one star to the other", () => {
      const points = service.traceSegment([2, 80], [14, 10]);

      expect(points[0]).toStrictEqual([2, 80]);
      expect(points.at(-1)).toStrictEqual([14, 10]);
      // Ninety degrees over the pole, at under a degree a step.
      expect(points.length).toBeGreaterThan(90);
    });

    it("crosses 0 hours rather than going around the pole", () => {
      const hours = service
        .traceSegment([23.5, 20], [0.5, 20])
        .map(([hour]) => hour);

      expect(hours.length).toBeGreaterThan(14);
      expect(hours.every((hour) => hour >= 23.5 || hour <= 0.5)).toBe(true);
    });

    it("keeps both ends of a segment without length", () => {
      expect(service.traceSegment([3, 20], [3, 20])).toStrictEqual([
        [3, 20],
        [3, 20],
      ]);
    });
  });

  describe("traceBorder", () => {
    it.each([
      ["east", 23, 0.5],
      ["west", 0.5, 23],
    ])("steps %s across 0 hours the short way", (_, from, to) => {
      const hours = service
        .traceBorder([
          [from, 10],
          [to, 10],
        ])
        .map(([hour]) => hour);

      expect(hours[0]).toBe(from);
      expect(hours.at(-1)).toBe(to);
      expect(hours.length).toBeGreaterThan(30);
      expect(
        hours.every((hour) => (hour >= 23 && hour < 24) || hour <= 0.5),
      ).toBe(true);
    });

    it("keeps a polar border at its declination instead of cutting across the pole", () => {
      const points = service.traceBorder([
        [8.7, 86],
        [14.2, 86],
      ]);

      expect(points.length).toBeGreaterThan(100);
      expect(points.every(([, declination]) => declination === 86)).toBe(true);
    });

    it("does not repeat the vertex where two edges join", () => {
      expect(
        service.traceBorder([
          [1, 10],
          [1, 10.5],
          [1, 11],
        ]),
      ).toStrictEqual([
        [1, 10],
        [1, 10.5],
        [1, 11],
      ]);
    });

    it("returns a lone vertex as it is and nothing for nothing", () => {
      expect(service.traceBorder([[3, 4]])).toStrictEqual([[3, 4]]);
      expect(service.traceBorder([])).toStrictEqual([]);
    });
  });

  describe("roundSkyPoint", () => {
    it.each([
      [
        [1.234_567_8, -5.678_912_3],
        [1.234_57, -5.6789],
      ],
      [
        [23.999_999_9, 10],
        [0, 10],
      ],
      [
        [-0.000_000_1, -0.000_000_1],
        [0, 0],
      ],
    ] as const)("rounds %j to %j", (point, rounded) => {
      expect(service.roundSkyPoint(point)).toStrictEqual(rounded);
    });
  });
});
