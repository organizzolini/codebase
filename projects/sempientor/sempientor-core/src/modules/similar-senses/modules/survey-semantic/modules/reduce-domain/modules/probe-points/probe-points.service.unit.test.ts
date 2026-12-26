import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VectorsService } from "../../../../../../../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../../../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../../similar-senses.service";

import { ProbeExpressionsService } from "./modules/probe-expressions/probe-expressions.service";
import { ProbePointsService } from "./probe-points.service";

import type { Model } from "../../../../../../../model/model.types";

describe(ProbePointsService, () => {
  let service: ProbePointsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProbePointsService, {
      mocks: [DataSource],
      providers: [
        SimilarSensesService,
        VectorsService,
        ProbeExpressionsService,
        { provide: MODEL, useValue: {} },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProbePointsService, {
      mocks: [DataSource, SimilarSensesService],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        ProbeExpressionsService,
      ],
    });

    expect(instance).toBeInstanceOf(ProbePointsService);
  });

  describe("combineOperands", () => {
    it("scales the sum of the unit vectors to unit length", () => {
      const point = service.combineOperands([
        { vector: [3, 0], weight: 1 },
        { vector: [0, 5], weight: 1 },
      ]);

      expect(point?.[0]).toBeCloseTo(Math.SQRT1_2, 12);
      expect(point?.[1]).toBeCloseTo(Math.SQRT1_2, 12);
    });

    it("weighs unit vectors, not raw ones, so length does not decide", () => {
      const point = service.combineOperands([
        { vector: [100, 0], weight: 1 },
        { vector: [0, 1], weight: -1 },
      ]);

      expect(point?.[0]).toBeCloseTo(Math.SQRT1_2, 12);
      expect(point?.[1]).toBeCloseTo(-Math.SQRT1_2, 12);
    });

    it("is null when the operands cancel", () => {
      expect(
        service.combineOperands([
          { vector: [2, 0], weight: 1 },
          { vector: [4, 0], weight: -1 },
        ]),
      ).toBeNull();
    });

    it("is null when the operands nearly cancel, within half precision", () => {
      expect(
        service.combineOperands([
          { vector: [1, 0], weight: 1 },
          { vector: [1, 0.0002], weight: -1 },
        ]),
      ).toBeNull();
    });

    it("is null when there is nothing to combine", () => {
      expect(service.combineOperands([])).toBeNull();
    });

    it("is null when an operand is itself the zero vector", () => {
      expect(
        service.combineOperands([
          { vector: [1, 0], weight: 1 },
          { vector: [0, 0], weight: 1 },
        ]),
      ).toBeNull();
    });
  });

  describe("describeCandidate", () => {
    const candidate = {
      etymologyNumber: 0,
      gloss: "x".repeat(80),
      id: "id",
      lemma: "king",
      partOfSpeech: "noun",
      position: 1,
    };

    it("quotes the qualifier, the start of the gloss and the id", () => {
      expect(service.describeCandidate(candidate)).toBe(
        `  king#noun#1: ${"x".repeat(60)} [id]`,
      );
    });

    it("names a numbered etymology", () => {
      expect(
        service.describeCandidate({ ...candidate, etymologyNumber: 2 }),
      ).toContain("king#noun#1 (etymology 2):");
    });
  });
});
