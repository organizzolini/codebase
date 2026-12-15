import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { ReviewFormatError } from "./import-review.constants";
import { ImportReviewService } from "./import-review.service";
import { ReviewDocumentService } from "./modules/review-document/review-document.service";

/** The services the import depends on. */
const MOCKS = [DataSource, RecordCoinagesService];

/** A review file marking one candidate rejected. */
const TEXT = [
  "# Candidate review (sempientor-review 1)",
  "",
  "## 1. unnew",
  "- Candidate: 0192d3a0-0000-7000-8000-000000000001",
  "- Decision: rejected",
  "- Definition:",
].join("\n");

describe(ImportReviewService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ImportReviewService, {
      mocks: MOCKS,
      providers: [ReviewDocumentService],
    });

    expect(instance).toBeInstanceOf(ImportReviewService);
  });

  it("stops the import on a failure that is not a row's own, so a rerun can finish it", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(ImportReviewService, {
      mocks: MOCKS,
      providers: [ReviewDocumentService],
    });

    mock(DataSource).query.mockRejectedValue(new Error("connection lost"));

    await expect(instance.importReview({ text: TEXT })).rejects.toThrow(
      "connection lost",
    );
  });

  it("refuses a file that is not a review file, and a text that is not a string", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ImportReviewService, {
      mocks: MOCKS,
      providers: [ReviewDocumentService],
    });

    await expect(
      instance.importReview({ text: "unnew,approved" }),
    ).rejects.toThrow(ReviewFormatError);
    await expect(instance.importReview({ text: 7 } as never)).rejects.toThrow(
      ZodError,
    );
  });
});
