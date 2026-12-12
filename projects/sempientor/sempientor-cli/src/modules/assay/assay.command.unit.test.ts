import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorAssaySurveyService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AssayCommand } from "./assay.command";

import type { AssaySurveySummary } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorAssaySurveyService];

const BLOCKED = { candidateId: "c", form: "unnew", senseIds: ["s"] };
const SUMMARY: AssaySurveySummary = {
  attestation: {
    assayed: 10,
    both: 0,
    corpusOnly: 1,
    lexiconOnly: 5,
    passed: 4,
  },
  form: { changed: 10, failed: 5, passed: 5 },
  meaning: {
    blocked: [BLOCKED],
    embedRequests: 1,
    failed: 1,
    judgeRequests: 2,
    model: "model",
    pages: 2,
    passed: 3,
    pending: 4,
    unjudged: 0,
    unsearched: 0,
    version: "version",
  },
  quotaExhausted: false,
  surveyId: "survey",
};
const { blocked: _blocked, ...MEANING_COUNTS } = SUMMARY.meaning;

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<AssayCommand> {
  assay: DeepMocked<SempientorAssaySurveyService>;
}

/** The command built over a mocked service that answers with the summary. */
async function build(summary = SUMMARY): Promise<Built> {
  const built = await buildTestingModule(AssayCommand, { mocks: MOCKS });
  const assay = built.mock(SempientorAssaySurveyService);

  assay.assaySurvey.mockResolvedValue(summary);

  return { ...built, assay };
}

describe(AssayCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssayCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(AssayCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(AssayCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseJudgeBatchSize("20")).toBe(20);
    expect(instance.parseLimit("100")).toBe(100);
    expect(instance.parseMinimumOccurrences("2")).toBe(2);
    expect(instance.parseNeighbors("7")).toBe(7);
    expect(instance.parseOffset("40")).toBe(40);

    expect(() => instance.parseOffset("-1")).toThrow("Too small");
  });

  it("assays the survey with the options and logs what each assay removed", async () => {
    expect.hasAssertions();

    const { assay, instance, logger } = await build();
    const options = {
      judgeBatchSize: 20,
      limit: 100,
      neighbors: 7,
      offset: 40,
    };

    await instance.run(["survey"], options);

    expect(assay.assaySurvey).toHaveBeenCalledExactlyOnceWith({
      ...options,
      surveyId: "survey",
    });
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Meaning blocked"),
      undefined,
      { blocked: [BLOCKED] },
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Assayed"),
      undefined,
      {
        attestation: SUMMARY.attestation,
        form: SUMMARY.form,
        meaning: MEANING_COUNTS,
        quotaExhausted: false,
        surveyId: "survey",
      },
    );
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("exits cleanly and says to run again when the quota is spent", async () => {
    expect.hasAssertions();

    const { instance, logger } = await build({
      ...SUMMARY,
      meaning: { ...SUMMARY.meaning, blocked: [] },
      quotaExhausted: true,
    });

    await expect(instance.run(["survey"], {})).resolves.toBeUndefined();

    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("run again"),
      undefined,
      expect.objectContaining({ quotaExhausted: true }),
    );
    expect(logger.log).not.toHaveBeenCalled();
  });

  it("lets a real error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { assay, instance } = await build();

    assay.assaySurvey.mockRejectedValue(new Error("network down"));

    await expect(instance.run([], {})).rejects.toThrow("network down");
    expect(assay.assaySurvey).toHaveBeenCalledWith({ surveyId: "" });
  });
});
