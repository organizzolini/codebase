import { readFile } from "node:fs/promises";

import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorImportReviewService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReviewImportCommand } from "./review-import.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

vi.mock(import("node:fs/promises"));

const MOCKS = [SempientorImportReviewService];

/** The tally of a decision with nothing imported. */
const NONE = { imported: 0, unchanged: 0, updated: 0 };

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<ReviewImportCommand> {
  service: DeepMocked<SempientorImportReviewService>;
}

/** The command built over a mocked service that answers with a small summary. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(ReviewImportCommand, {
    mocks: MOCKS,
  });
  const service = built.mock(SempientorImportReviewService);

  vi.mocked(readFile).mockResolvedValue("# review\n");
  service.importReview.mockResolvedValue({
    approved: { ...NONE, imported: 2 },
    awaitingDefinition: [{ candidateId: "a", form: "unnew", row: 1 }],
    changed: true,
    coinages: { recorded: 1, revised: 0 },
    errors: [{ candidateId: "b", line: 12, message: "bad", row: 3 }],
    rejected: NONE,
    rows: 4,
    skipped: 1,
    surveyId: null,
    text: "summary text with every error",
  });

  return { ...built, service };
}

describe(ReviewImportCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReviewImportCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(ReviewImportCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ReviewImportCommand, { mocks: MOCKS });
  });

  it("reads the file, imports its text and logs the whole summary text", async () => {
    expect.hasAssertions();

    const { instance, logger, service } = await build();

    await instance.run(["review.md"]);

    expect(readFile).toHaveBeenCalledExactlyOnceWith("review.md", "utf8");
    expect(service.importReview).toHaveBeenCalledExactlyOnceWith({
      text: "# review\n",
    });
    expect(logger.log).toHaveBeenCalledExactlyOnceWith(
      "📥 Imported review decisions\nsummary text with every error",
      undefined,
      { file: "review.md" },
    );
  });

  it("lets an error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { instance, service } = await build();

    service.importReview.mockRejectedValue(new Error("not a review file"));

    await expect(instance.run(["review.md"])).rejects.toThrow(
      "not a review file",
    );
  });

  it("reads an empty path when none is given, which the file system refuses", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(readFile).mockRejectedValue(new Error("ENOENT"));

    await expect(instance.run([])).rejects.toThrow("ENOENT");
    expect(readFile).toHaveBeenCalledWith("", "utf8");
  });
});
