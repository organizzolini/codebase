import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorIngestionService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestCommand } from "./ingest.command";

const SUMMARY = {
  entriesRead: 3,
  linesRead: 5,
  malformed: 1,
  otherLanguage: 1,
  pronunciationsWritten: 4,
  resumedFrom: 10,
  sensesWritten: 6,
  wordsWritten: 3,
};

describe(IngestCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IngestCommand, {
      mocks: [SempientorIngestionService],
    });

    expect(instance).toBeInstanceOf(IngestCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(IngestCommand, {
      mocks: [SempientorIngestionService],
    });
  });

  it("returns the file option unchanged", async () => {
    const { instance } = await buildTestingModule(IngestCommand, {
      mocks: [SempientorIngestionService],
    });

    expect(instance.parseFile("snapshot.jsonl")).toBe("snapshot.jsonl");
  });

  it("ingests the named file through the ingestion service and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(IngestCommand, {
      mocks: [SempientorIngestionService],
    });
    const ingestion = mock(SempientorIngestionService);

    ingestion.ingestFile.mockResolvedValue(SUMMARY);

    await instance.run([], { file: "snapshot.jsonl" });

    expect(ingestion.ingestFile).toHaveBeenCalledExactlyOnceWith(
      "snapshot.jsonl",
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Ingested"),
      undefined,
      SUMMARY,
    );
  });
});
