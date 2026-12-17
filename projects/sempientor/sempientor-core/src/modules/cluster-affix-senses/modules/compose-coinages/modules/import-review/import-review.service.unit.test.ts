import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReviewFormatError } from "./import-review.constants";
import { ImportReviewService } from "./import-review.service";

import type { ReviewRow, ReviewRowIssue } from "./import-review.types";

/** The services the import depends on. */
const MOCKS = [DataSource];

/** A review file marking one reading rejected. */
const TEXT = [
  "# Coinage review (sempientor-review 1)",
  "",
  "## 1. unnew",
  "- Coinage: 0192d3a0-0000-7000-8000-000000000001",
  "- Decision: rejected",
  "- Definition:",
].join("\n");

const service = new ImportReviewService(createMock<DataSource>());

/** A survey id and three coinage ids. */
const SURVEY = "0192d3a0-0000-7000-8000-0000000000aa";

const FIRST = "0192d3a0-0000-7000-8000-000000000001";

const SECOND = "0192d3a0-0000-7000-8000-000000000002";

const THIRD = "0192d3a0-0000-7000-8000-000000000003";

/** The header every review file starts with. */
const HEADER = [
  "# Coinage review (sempientor-review 1)",
  "",
  `- Survey: ${SURVEY}`,
  "",
];

/** A review file of the given lines under the header. */
const file = (...lines: string[]): string => [...HEADER, ...lines].join("\n");

/** The issues a file reads into. */
function issuesOf(text: string): ReviewRowIssue[] {
  return service
    .parseReview(text)
    .entries.filter((entry): entry is ReviewRowIssue => !service.isRow(entry));
}

/** The rows a file reads into, failing if any entry is an issue. */
function rowsOf(text: string): ReviewRow[] {
  return service
    .parseReview(text)
    .entries.filter((entry) => service.isRow(entry));
}

describe(ImportReviewService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ImportReviewService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(ImportReviewService);
  });

  it("stops the import on a failure that is not a row's own, so a rerun can finish it", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(ImportReviewService, {
      mocks: MOCKS,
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
    });

    await expect(
      instance.importReview({ text: "unnew,approved" }),
    ).rejects.toThrow(ReviewFormatError);
    await expect(instance.importReview({ text: 7 } as never)).rejects.toThrow(
      ZodError,
    );
  });

  describe("import-review utilities", () => {
    describe("parseReview", () => {
      it("reads a section by its Coinage, Decision and Definition lines, ignoring evidence", () => {
        expect.hasAssertions();

        const { entries, surveyId } = service.parseReview(
          file(
            "## 4. unnew",
            "",
            `- Coinage: ${FIRST}`,
            "- Parts:",
            "  - un (prefix): not",
            "- Support: 7",
            "- Decision: approved",
            "- Definition: Not new, but familiar.",
            "",
          ),
        );

        expect(surveyId).toBe(SURVEY);
        expect(entries).toStrictEqual([
          {
            coinageId: FIRST,
            decision: "approved",
            definition: "Not new, but familiar.",
            form: "unnew",
            line: 5,
            row: 1,
          },
        ]);
      });

      it("reads a definition that runs over several lines, keeping blank lines inside it", () => {
        expect.hasAssertions();

        const [row] = rowsOf(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            "- Decision: approved",
            "- Definition:",
            "  First line.",
            "",
            "Second line.   ",
            "",
          ),
        );

        expect(row?.definition).toBe("First line.\n\nSecond line.");
      });

      it("accepts CRLF line endings, a byte order mark and trailing whitespace", () => {
        expect.hasAssertions();

        const text = `${String.fromCodePoint(0xfe_ff)}${file(
          "## 1. unnew   ",
          `- Coinage: ${FIRST}   `,
          "- Decision: approved  ",
          "- Definition: Worn familiar.  ",
        ).replaceAll("\n", "\r\n")}`;

        expect(rowsOf(text)).toStrictEqual([
          expect.objectContaining({
            coinageId: FIRST,
            decision: "approved",
            definition: "Worn familiar.",
            form: "unnew",
          }),
        ]);
      });

      it("reads the Decision without regard to case or surrounding whitespace", () => {
        expect.hasAssertions();

        const decisions = ["APPROVED", "  Rejected ", "pEnding"].map(
          (decision) =>
            rowsOf(
              file(
                "## 1. unnew",
                `- Coinage: ${FIRST}`,
                `- Decision:   ${decision}`,
                "- Definition:",
              ),
            ).map((row) => row.decision),
        );

        expect(decisions).toStrictEqual([
          ["approved"],
          ["rejected"],
          ["pending"],
        ]);
      });

      it("counts the first Coinage and Decision line of a section only, and a repeated Definition line is part of the definition", () => {
        expect.hasAssertions();

        const [row] = rowsOf(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            `- Coinage: ${SECOND}`,
            "- Decision: rejected",
            "- Decision: approved",
            "- Definition: One.",
            "- Definition: Two.",
          ),
        );

        expect(row).toMatchObject({
          coinageId: FIRST,
          decision: "rejected",
          definition: "One.\n- Definition: Two.",
        });
      });

      it("reports a Decision or Coinage line after the Definition, naming the first one found, instead of reading the row", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            "- Decision: pending",
            "- Definition: Familiar.",
            "- decision: approved",
            `- Coinage: ${SECOND}`,
            "## 2. unsinge",
            `- Coinage: ${SECOND}`,
            "- Decision: rejected",
            "- Definition: Scorched.",
            "  - Decision: approved",
          ),
        );

        expect(issues).toStrictEqual([
          {
            coinageId: FIRST,
            line: 5,
            message:
              'a "- Decision:" line after "- Definition:" is part of the definition; move it above the Definition',
            row: 1,
          },
        ]);
      });

      it("does not take an indented line for a key", () => {
        expect.hasAssertions();

        const [issue] = issuesOf(
          file("## 1. unnew", `  - Coinage: ${FIRST}`, "- Decision: approved"),
        );

        expect(issue?.message).toBe('it has no "- Coinage:" line');
      });

      it("numbers rows by section and lines by the heading, and keeps the rows in order", () => {
        expect.hasAssertions();

        const { entries } = service.parseReview(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            "- Decision: pending",
            "## 2. unsinge",
            `- Coinage: ${SECOND}`,
            "- Decision: maybe",
            "## 3. fairer",
            `- Coinage: ${THIRD}`,
            "- Decision: rejected",
          ),
        );

        expect(entries.map((entry) => [entry.row, entry.line])).toStrictEqual([
          [1, 5],
          [2, 8],
          [3, 11],
        ]);
        expect(entries.map((entry) => service.isRow(entry))).toStrictEqual([
          true,
          false,
          true,
        ]);
      });

      it("reports a Coinage that is missing or not a uuid, and a Decision that is missing or unknown", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. a",
            "- Decision: approved",
            "## 2. b",
            "- Coinage: 12",
            "- Decision: approved",
            "## 3. c",
            `- Coinage: ${FIRST}`,
            "## 4. d",
            `- Coinage: ${SECOND}`,
            "- Decision: Approve",
            "## 5. e",
            `- Coinage: ${THIRD}`,
            "- Decision:",
          ),
        );

        expect(
          issues.map(({ coinageId, message, row }) => [
            row,
            coinageId,
            message,
          ]),
        ).toStrictEqual([
          [1, null, 'it has no "- Coinage:" line'],
          [2, null, 'Coinage "12" is not a uuid'],
          [3, FIRST, 'it has no "- Decision:" line'],
          [
            4,
            SECOND,
            'Decision "Approve" is not approved, rejected or pending',
          ],
          [5, THIRD, 'Decision "" is not approved, rejected or pending'],
        ]);
      });

      it("rejects a section whose Definition a line starting with two number signs would cut, and the row before it", () => {
        expect.hasAssertions();

        const { entries } = service.parseReview(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            "- Decision: approved",
            "- Definition: A thing so odd",
            "## it needs a second line",
            "that goes on.",
            "## 2. unsinge",
            `- Coinage: ${SECOND}`,
            "- Decision: rejected",
          ),
        );

        expect(entries).toStrictEqual([
          expect.objectContaining({
            coinageId: FIRST,
            message: expect.stringContaining("cut short"),
            row: 1,
          }),
          expect.objectContaining({
            message: expect.stringContaining(
              'is not a "## <rank>. <form>" heading',
            ),
            row: 2,
          }),
          expect.objectContaining({ decision: "rejected", row: 3 }),
        ]);
      });

      it("rejects the row before a section that has a numbered heading but no Coinage line", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. unnew",
            `- Coinage: ${FIRST}`,
            "- Decision: approved",
            "- Definition: Odd",
            "## 2. and so on",
            "more text",
          ),
        );

        expect(issues.map(({ row }) => row)).toStrictEqual([1, 2]);
      });

      it("reads a file with a header and no sections, and one with no Survey line", () => {
        expect.hasAssertions();

        expect(service.parseReview(file())).toStrictEqual({
          entries: [],
          surveyId: SURVEY,
        });
        expect(
          service.parseReview("# Coinage review (sempientor-review 1)\n"),
        ).toStrictEqual({ entries: [], surveyId: null });
      });

      it("refuses a file without the format header or with another version", () => {
        expect.hasAssertions();

        expect(() => service.parseReview("")).toThrow(ReviewFormatError);
        expect(() => service.parseReview("## 1. unnew\n")).toThrow(
          /must start with/,
        );
        expect(() =>
          service.parseReview("# Coinage review (sempientor-review 2)\n"),
        ).toThrow(/Unsupported review format "sempientor-review 2"/);
      });

      it("refuses a header whose Survey is not a uuid", () => {
        expect.hasAssertions();

        expect(() =>
          service.parseReview(
            "# Coinage review (sempientor-review 1)\n- Survey: nope\n",
          ),
        ).toThrow(/Survey "nope" is not a uuid/);
      });
    });

    describe("renderSummary", () => {
      it("renders counts, what awaits a definition and each error, and says when nothing changed", () => {
        expect.hasAssertions();

        const tally = { unchanged: 2, updated: 3 };
        const text = service.renderSummary({
          approved: tally,
          awaitingDefinition: [{ coinageId: FIRST, form: "unnew", row: 2 }],
          changed: false,
          errors: [{ coinageId: null, line: 9, message: "bad", row: 3 }],
          rejected: { unchanged: 0, updated: 0 },
          rows: 6,
          skipped: 7,
          surveyId: null,
        });

        expect(text).toBe(
          [
            "Read 6 rows.",
            "Approved: 3 updated, 2 unchanged",
            "Rejected: 0 updated, 0 unchanged",
            "Pending: 7 skipped",
            `Awaiting a definition: row 2, unnew (${FIRST})`,
            "Error in row 3 (line 9): bad",
            "Errors: 1",
            "Nothing changed.",
          ].join("\n"),
        );
      });

      it("names the survey and says when changes were recorded", () => {
        expect.hasAssertions();

        const empty = { unchanged: 0, updated: 0 };
        const text = service.renderSummary({
          approved: empty,
          awaitingDefinition: [],
          changed: true,
          errors: [],
          rejected: empty,
          rows: 0,
          skipped: 0,
          surveyId: SURVEY,
        });

        expect(text).toContain(`Read 0 rows of survey ${SURVEY}.`);
        expect(text).toContain("Changes were recorded.");
      });
    });
  });
});
