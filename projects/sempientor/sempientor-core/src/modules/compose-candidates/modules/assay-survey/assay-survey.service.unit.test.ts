import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BlockMeaningService } from "../block-meaning/block-meaning.service";

import { EMPTY_MEANING } from "./assay-survey.constants";
import { AssaySurveyService } from "./assay-survey.service";
import { AssayCandidatesService } from "./modules/assay-candidates/assay-candidates.service";
import { AttestCandidatesService } from "./modules/attest-candidates/attest-candidates.service";

import type { BlockMeaningSummary } from "../block-meaning/block-meaning.types";

/** A survey id no row has. */
const MISSING = "00000000-0000-4000-8000-000000000000";

/** A page that judged two candidates and failed one, naming a blocker. */
const PAGE: BlockMeaningSummary = {
  blocked: [{ candidateId: "a", form: "unnew", senseIds: ["s"] }],
  embedRequests: 1,
  failed: 1,
  judgeRequests: 2,
  lastPlace: 4,
  model: "model",
  passed: 1,
  pending: 3,
  quotaExhausted: false,
  unjudged: 1,
  unsearched: 0,
  version: "version",
};

describe(AssaySurveyService, () => {
  let service: AssaySurveyService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(AssaySurveyService, {
      mocks: [
        AssayCandidatesService,
        AttestCandidatesService,
        BlockMeaningService,
        DataSource,
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssaySurveyService, {
      mocks: [
        AssayCandidatesService,
        AttestCandidatesService,
        BlockMeaningService,
        DataSource,
      ],
    });

    expect(instance).toBeInstanceOf(AssaySurveyService);
  });

  it("rejects a survey that does not exist before assaying anything", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(AssaySurveyService, {
      mocks: [
        AssayCandidatesService,
        AttestCandidatesService,
        BlockMeaningService,
        DataSource,
      ],
    });

    mock(DataSource).query.mockResolvedValue([]);

    await expect(instance.assaySurvey({ surveyId: MISSING })).rejects.toThrow(
      `Survey ${MISSING} does not exist.`,
    );
    expect(
      mock(AssayCandidatesService).assayFormBlocking,
    ).not.toHaveBeenCalled();
  });

  describe("addPage", () => {
    it("adds a page to a run that has taken none", () => {
      expect(service.addPage(EMPTY_MEANING, PAGE)).toStrictEqual({
        blocked: PAGE.blocked,
        embedRequests: 1,
        failed: 1,
        judgeRequests: 2,
        model: "model",
        pages: 1,
        passed: 1,
        pending: 3,
        unjudged: 1,
        unsearched: 0,
        version: "version",
      });
    });

    it("adds every count and keeps every blocker over two pages", () => {
      const second = {
        ...PAGE,
        blocked: [{ candidateId: "b", form: "unsinge", senseIds: ["t"] }],
        unsearched: 2,
      };
      const total = service.addPage(
        service.addPage(EMPTY_MEANING, PAGE),
        second,
      );

      expect(total).toMatchObject({
        embedRequests: 2,
        failed: 2,
        judgeRequests: 4,
        pages: 2,
        pending: 6,
        unsearched: 2,
      });
      expect(total.blocked.map(({ form }) => form)).toStrictEqual([
        "unnew",
        "unsinge",
      ]);
    });
  });
});
