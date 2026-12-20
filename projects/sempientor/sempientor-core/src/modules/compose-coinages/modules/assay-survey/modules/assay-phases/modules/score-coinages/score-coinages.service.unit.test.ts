import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SCORE_WEIGHTS } from "./score-coinages.constants";
import { ScoreCoinagesService } from "./score-coinages.service";

const service = new ScoreCoinagesService(createMock<DataSource>());

describe(ScoreCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScoreCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ScoreCoinagesService);
  });

  describe("the lexical score", () => {
    describe("saturating", () => {
      it("gives nothing for a count of zero", () => {
        expect.hasAssertions();

        expect(service.saturating(0, 1000)).toBe(0);
      });

      it("gives one at the saturation and above it, never more", () => {
        expect.hasAssertions();

        expect(service.saturating(1000, 1000)).toBe(1);
        expect(service.saturating(5000, 1000)).toBe(1);
      });

      it("rises by log between zero and the saturation", () => {
        expect.hasAssertions();

        const low = service.saturating(10, 1000);
        const high = service.saturating(100, 1000);

        expect(low).toBeGreaterThan(0);
        expect(high).toBeGreaterThan(low);
        expect(high).toBeLessThan(1);
        expect(high).toBeCloseTo(Math.log(101) / Math.log(1001), 12);
      });
    });

    describe("weightedScore", () => {
      it("scores one when every component is one", () => {
        expect.hasAssertions();

        expect(
          service.weightedScore({
            familiarity: 1,
            judge: 1,
            productivity: 1,
            typicality: 1,
          }),
        ).toBeCloseTo(1, 12);
      });

      it("scores the judge's prior alone when every other component is zero", () => {
        expect.hasAssertions();

        expect(
          service.weightedScore({
            familiarity: 0,
            judge: 0.5,
            productivity: 0,
            typicality: 0,
          }),
        ).toBeCloseTo(0.2, 12);
      });

      it("weighs each component by its weight", () => {
        expect.hasAssertions();

        expect(SCORE_WEIGHTS.judge).toBeCloseTo(0.4, 12);
        expect(
          service.weightedScore({
            familiarity: 0,
            judge: 1,
            productivity: 0,
            typicality: 0,
          }),
        ).toBeCloseTo(0.4, 12);
      });
    });
  });
});
