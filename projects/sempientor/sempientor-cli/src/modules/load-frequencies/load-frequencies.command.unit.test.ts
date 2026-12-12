import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorAttestCandidatesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LoadFrequenciesCommand } from "./load-frequencies.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorAttestCandidatesService];

const SUMMARY = { linesRead: 3, malformed: 1, resumedFrom: 0, rowsWritten: 2 };

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<LoadFrequenciesCommand> {
  attest: DeepMocked<SempientorAttestCandidatesService>;
}

/** The command built over a mocked service that answers with the summary. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(LoadFrequenciesCommand, {
    mocks: MOCKS,
  });
  const attest = built.mock(SempientorAttestCandidatesService);

  attest.loadFrequenciesFile.mockResolvedValue(SUMMARY);

  return { ...built, attest };
}

describe(LoadFrequenciesCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LoadFrequenciesCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(LoadFrequenciesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LoadFrequenciesCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseFile("corpus.tsv")).toBe("corpus.tsv");
    expect(instance.parseLanguage("de")).toBe("de");
  });

  it("loads the file through the service and logs the counts", async () => {
    expect.hasAssertions();

    const { attest, instance, logger } = await build();

    await instance.run([], { file: "corpus.tsv", language: "de" });

    expect(attest.loadFrequenciesFile).toHaveBeenCalledExactlyOnceWith({
      language: "de",
      path: "corpus.tsv",
    });
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Loaded"),
      undefined,
      SUMMARY,
    );
  });
});
