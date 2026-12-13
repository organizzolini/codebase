import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorPronunciationBackfillService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BackfillPronunciationsCommand } from "./backfill-pronunciations.command";

const SUMMARY = {
  entriesRead: 5,
  linesRead: 7,
  malformed: 1,
  pronunciationsWritten: 2,
  resumedFrom: 10,
  skippedLexicon: 1,
  unmatched: 2,
  wordsMatched: 3,
};

describe(BackfillPronunciationsCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      BackfillPronunciationsCommand,
      { mocks: [SempientorPronunciationBackfillService] },
    );

    expect(instance).toBeInstanceOf(BackfillPronunciationsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(BackfillPronunciationsCommand, {
      mocks: [SempientorPronunciationBackfillService],
    });
  });

  it("returns the file option unchanged", async () => {
    const { instance } = await buildTestingModule(
      BackfillPronunciationsCommand,
      { mocks: [SempientorPronunciationBackfillService] },
    );

    expect(instance.parseFile("cmudict.dict")).toBe("cmudict.dict");
  });

  it("backfills from the named file through the backfill service and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      BackfillPronunciationsCommand,
      { mocks: [SempientorPronunciationBackfillService] },
    );
    const backfill = mock(SempientorPronunciationBackfillService);

    backfill.backfillFile.mockResolvedValue(SUMMARY);

    await instance.run([], { file: "cmudict.dict" });

    expect(backfill.backfillFile).toHaveBeenCalledExactlyOnceWith(
      "cmudict.dict",
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Backfilled"),
      undefined,
      SUMMARY,
    );
  });
});
