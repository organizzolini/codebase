import { describe, expect, it, vi } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScoreWordlikenessService } from "../../score-wordlikeness.service";

import { SurveyPhonotacticService } from "./survey-phonotactic.service";

import type { WordlikenessModel } from "../../score-wordlikeness.types";
import type { EntityManager } from "typeorm";

const MOCKS = [DataSource, ScoreWordlikenessService];

/** A model with nothing in it, enough to score nothing. */
const EMPTY_MODEL: WordlikenessModel = {
  biphones: new Map(),
  floor: 1e-6,
  segments: new Map(),
};

/** The service over a connection whose transaction runs on a manager answering each query in turn. */
async function build(answers: unknown[][]): Promise<SurveyPhonotacticService> {
  const { instance, mock } = await buildTestingModule(
    SurveyPhonotacticService,
    { mocks: MOCKS },
  );
  const query = vi.fn();
  const manager = { query } as unknown as EntityManager;

  for (const answer of answers) {
    query.mockResolvedValueOnce(answer);
  }

  mock(ScoreWordlikenessService).loadModel.mockResolvedValue(EMPTY_MODEL);
  mock(DataSource).transaction.mockImplementation((async (
    run: (manager: EntityManager) => Promise<unknown>,
  ) => run(manager)) as never);

  return instance;
}

describe(SurveyPhonotacticService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveyPhonotacticService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(SurveyPhonotacticService);
  });

  it("fails clearly when the survey upsert returns no row", async () => {
    expect.hasAssertions();

    // Inventory segments, inventory pairs, one empty occupant page, then no survey row.
    const service = await build([[], [], [], []]);

    await expect(service.surveyPhonotactic()).rejects.toThrow(
      "The survey upsert returned no row",
    );
  });

  it("fails clearly when the occupancy count returns no row", async () => {
    expect.hasAssertions();

    // Inventory segments, inventory pairs, one empty occupant page, the survey, the prune, then no count row.
    const service = await build([[], [], [], [{ id: "survey" }], [], []]);

    await expect(service.surveyPhonotactic()).rejects.toThrow(
      "The gap count returned no row",
    );
  });
});
