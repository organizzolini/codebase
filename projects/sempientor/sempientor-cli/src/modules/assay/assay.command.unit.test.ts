import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorAssaySurveyService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AssayCommand } from "./assay.command";

import type { AssaySurveySummary } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorAssaySurveyService];

const SUMMARY: AssaySurveySummary = {
  embedded: 7,
  embedRequests: 1,
  finished: true,
  judged: 7,
  judgeRequests: 2,
  model: "model",
  phase: "judge",
  placed: 7,
  quotaExhausted: false,
  resumed: false,
  surveyId: "survey",
  unrated: 0,
};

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

    expect(() => instance.parseLimit("0")).toThrow("Too small");
    expect(() => instance.parseJudgeBatchSize("5abc")).toThrow(
      "expected number",
    );
  });

  it("assays the survey with the options and logs what the run did", async () => {
    expect.hasAssertions();

    const { assay, instance, logger } = await build();
    const options = { judgeBatchSize: 20, limit: 100 };

    await instance.run(["survey"], options);

    expect(assay.assaySurvey).toHaveBeenCalledExactlyOnceWith({
      ...options,
      surveyId: "survey",
    });
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Assayed the survey"),
      undefined,
      SUMMARY,
    );
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("exits cleanly and says to run again when the quota is spent", async () => {
    expect.hasAssertions();

    const { instance, logger } = await build({
      ...SUMMARY,
      finished: false,
      quotaExhausted: true,
      stoppedBy: "quota",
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
