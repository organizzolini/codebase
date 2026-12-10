import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorLearnPhonotacticsService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LearnPhonotacticsCommand } from "./learn-phonotactics.command";

const MOCKS = [SempientorLearnPhonotacticsService];

const SUMMARY = {
  biphones: 80,
  rowsChanged: 121,
  segments: 41,
  wordTranscriptionsLearned: 30,
  wordTranscriptionsSkipped: 3,
};

describe(LearnPhonotacticsCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LearnPhonotacticsCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(LearnPhonotacticsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LearnPhonotacticsCommand, { mocks: MOCKS });
  });

  it("learns through the service and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      LearnPhonotacticsCommand,
      { mocks: MOCKS },
    );
    const learn = mock(SempientorLearnPhonotacticsService);

    learn.learnPhonotactics.mockResolvedValue(SUMMARY);

    await instance.run();

    expect(learn.learnPhonotactics).toHaveBeenCalledExactlyOnceWith();
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Learned"),
      undefined,
      SUMMARY,
    );
  });
});
