import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../model/model.constants";

import { AssaySurveyService } from "./assay-survey.service";
import { AssayPhasesService } from "./modules/assay-phases/assay-phases.service";

import type { Model } from "../../../model/model.types";
import type { AssayState } from "./assay-survey.types";

/** A survey id no row has. */
const MISSING = "00000000-0000-4000-8000-000000000000";

const service = new AssaySurveyService(
  createMock<DataSource>(),
  createMock<GraphRunsService>(),
  createMock<AssayPhasesService>(),
  createMock<Model>(),
);

/** A state in a phase with a budget. */
function stateIn(
  phase: AssayState["phase"],
  budget: null | number,
): AssayState {
  return {
    budget,
    cursor: "last",
    phase,
    processed: 3,
    unrated: [],
    wave: [],
  };
}

describe(AssaySurveyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssaySurveyService, {
      mocks: [AssayPhasesService, DataSource, GraphRunsService],
      providers: [{ provide: MODEL, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(AssaySurveyService);
  });

  it("rejects a survey that does not exist before embedding anything", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(AssaySurveyService, {
      mocks: [AssayPhasesService, DataSource, GraphRunsService],
      providers: [{ provide: MODEL, useValue: {} }],
    });

    mock(DataSource).query.mockResolvedValue([]);

    await expect(instance.assaySurvey({ surveyId: MISSING })).rejects.toThrow(
      `Survey ${MISSING} does not exist.`,
    );
    expect(mock(AssayPhasesService).embedGlosses).not.toHaveBeenCalled();
  });

  describe("assay survey utilities", () => {
    describe("advance", () => {
      it("moves each phase to the next with no cursor and the count kept", () => {
        expect(service.advance(stateIn("wave", null)).phase).toBe("embed");
        expect(service.advance(stateIn("embed", null))).toStrictEqual({
          cursor: null,
          phase: "nearest",
          processed: 3,
        });
        expect(service.advance(stateIn("nearest", null)).phase).toBe("judge");
      });

      it("follows judging with the next wave", () => {
        expect(service.advance(stateIn("judge", null)).phase).toBe("wave");
      });
    });

    describe("waveSize", () => {
      it("is one embedding request's worth, or a third of the budget, rounded up", () => {
        expect(service.waveSize(stateIn("wave", null))).toBe(500);
        expect(service.waveSize(stateIn("wave", 3000))).toBe(500);
        expect(service.waveSize(stateIn("wave", 15))).toBe(5);
        expect(service.waveSize(stateIn("wave", 1))).toBe(1);
      });
    });

    describe("withWave", () => {
      it("gives a state saved before waves an empty one, and keeps a wave it holds", () => {
        const { wave: _wave, ...beforeWaves } = stateIn("embed", null);

        expect(service.withWave(beforeWaves as AssayState).wave).toStrictEqual(
          [],
        );
        expect(
          service.withWave({ ...stateIn("judge", null), wave: ["a"] }).wave,
        ).toStrictEqual(["a"]);
      });
    });

    describe("remainingOf", () => {
      it("is the budget, or unlimited without one", () => {
        expect(service.remainingOf(stateIn("embed", 4))).toBe(4);
        expect(service.remainingOf(stateIn("embed", null))).toBe(
          Number.POSITIVE_INFINITY,
        );
      });
    });
  });
});
