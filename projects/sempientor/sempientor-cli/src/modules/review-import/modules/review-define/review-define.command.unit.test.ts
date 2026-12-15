import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorDefineCoinagesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReviewDefineCommand } from "./review-define.command";

import type { DefineCoinagesSummary } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorDefineCoinagesService];

const FAILURE = { candidateId: "c", form: "unnew", reason: "empty" };
const SUMMARY: DefineCoinagesSummary = {
  failed: [FAILURE],
  model: "model",
  quotaExhausted: false,
  requests: 2,
  taken: 4,
  unattempted: 0,
  version: "version",
  written: 3,
};
const { failed: _failed, ...COUNTS } = SUMMARY;

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<ReviewDefineCommand> {
  define: DeepMocked<SempientorDefineCoinagesService>;
}

/** The command built over a mocked service that answers with the summary. */
async function build(summary = SUMMARY): Promise<Built> {
  const built = await buildTestingModule(ReviewDefineCommand, {
    mocks: MOCKS,
  });
  const define = built.mock(SempientorDefineCoinagesService);

  define.defineCoinages.mockResolvedValue(summary);

  return { ...built, define };
}

describe(ReviewDefineCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReviewDefineCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(ReviewDefineCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ReviewDefineCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseBatchSize("8")).toBe(8);
    expect(instance.parseLimit("20")).toBe(20);
  });

  it("defines the approved candidates and logs the counts and the failures", async () => {
    expect.hasAssertions();

    const { define, instance, logger } = await build();

    await instance.run(["survey"], { batchSize: 8, limit: 20 });

    expect(define.defineCoinages).toHaveBeenCalledExactlyOnceWith({
      batchSize: 8,
      limit: 20,
      surveyId: "survey",
    });
    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
      "⚠️ Left these candidates without a definition",
      undefined,
      { failed: [FAILURE] },
    );
    expect(logger.log).toHaveBeenCalledExactlyOnceWith(
      "📖 Defined the approved candidates",
      undefined,
      { ...COUNTS, failed: 1 },
    );
  });

  it("runs over every survey when none is named and warns nothing when nothing failed", async () => {
    expect.hasAssertions();

    const { define, instance, logger } = await build({
      ...SUMMARY,
      failed: [],
    });

    await instance.run([], {});

    expect(define.defineCoinages).toHaveBeenCalledExactlyOnceWith({
      surveyId: undefined,
    });
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("warns and returns when the quota ended the run, so the command exits zero", async () => {
    expect.hasAssertions();

    const { instance, logger } = await build({
      ...SUMMARY,
      quotaExhausted: true,
      unattempted: 1,
    });

    await instance.run(["survey"], {});

    expect(logger.log).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenLastCalledWith(
      "⏳ Stopped because the daily quota is spent; run again to resume the candidates awaiting a definition",
      undefined,
      { ...COUNTS, failed: 1, quotaExhausted: true, unattempted: 1 },
    );
  });

  it("lets an error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { define, instance } = await build();

    define.defineCoinages.mockRejectedValue(new Error("boom"));

    await expect(instance.run(["survey"], {})).rejects.toThrow("boom");
  });
});
