import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorMorphemizeService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MorphemizeCommand } from "./morphemize.command";

const SUMMARY = {
  decomposed: 3,
  entriesRead: 5,
  linesRead: 7,
  malformed: 1,
  morphemizationsWritten: 4,
  otherLanguage: 1,
  partsWritten: 8,
  resumedFrom: 10,
  unmatched: 0,
  unmorphemized: 2,
};

describe(MorphemizeCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeCommand, {
      mocks: [SempientorMorphemizeService],
    });

    expect(instance).toBeInstanceOf(MorphemizeCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(MorphemizeCommand, {
      mocks: [SempientorMorphemizeService],
    });
  });

  it("returns the file option unchanged", async () => {
    const { instance } = await buildTestingModule(MorphemizeCommand, {
      mocks: [SempientorMorphemizeService],
    });

    expect(instance.parseFile("lexicon.jsonl")).toBe("lexicon.jsonl");
  });

  it("morphemizes the named file through the morphemize service and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      MorphemizeCommand,
      { mocks: [SempientorMorphemizeService] },
    );
    const morphemize = mock(SempientorMorphemizeService);

    morphemize.morphemizeFile.mockResolvedValue(SUMMARY);

    await instance.run([], { file: "lexicon.jsonl" });

    expect(morphemize.morphemizeFile).toHaveBeenCalledExactlyOnceWith(
      "lexicon.jsonl",
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Morphemized"),
      undefined,
      SUMMARY,
    );
  });
});
