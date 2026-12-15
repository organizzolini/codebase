import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReviewFormatError } from "../../import-review.constants";

import { ReviewDocumentService } from "./review-document.service";

import type { ReviewRow, ReviewRowIssue } from "../../import-review.types";

/** A survey id and three candidate ids. */
const SURVEY = "0192d3a0-0000-7000-8000-0000000000aa";

const FIRST = "0192d3a0-0000-7000-8000-000000000001";

const SECOND = "0192d3a0-0000-7000-8000-000000000002";

const THIRD = "0192d3a0-0000-7000-8000-000000000003";

/** The header every review file starts with. */
const HEADER = [
  "# Candidate review (sempientor-review 1)",
  "",
  `- Survey: ${SURVEY}`,
  "",
];

/** A review file of the given lines under the header. */
const file = (...lines: string[]): string => [...HEADER, ...lines].join("\n");

describe(ReviewDocumentService, () => {
  let service: ReviewDocumentService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ReviewDocumentService));
  });

  /** The issues a file reads into. */
  function issuesOf(text: string): ReviewRowIssue[] {
    return service
      .parseReview(text)
      .entries.filter(
        (entry): entry is ReviewRowIssue => !service.isRow(entry),
      );
  }

  /** The rows a file reads into, failing if any entry is an issue. */
  function rowsOf(text: string): ReviewRow[] {
    return service
      .parseReview(text)
      .entries.filter((entry) => service.isRow(entry));
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReviewDocumentService);

    expect(instance).toBeInstanceOf(ReviewDocumentService);
  });

  describe("import-review utilities", () => {
    describe("parseReview", () => {
      it("reads a section by its Candidate, Decision and Definition lines, ignoring evidence", () => {
        expect.hasAssertions();

        const { entries, surveyId } = service.parseReview(
          file(
            "## 4. unnew",
            "",
            `- Candidate: ${FIRST}`,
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
            candidateId: FIRST,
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
            `- Candidate: ${FIRST}`,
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
          `- Candidate: ${FIRST}   `,
          "- Decision: approved  ",
          "- Definition: Worn familiar.  ",
        ).replaceAll("\n", "\r\n")}`;

        expect(rowsOf(text)).toStrictEqual([
          expect.objectContaining({
            candidateId: FIRST,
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
                `- Candidate: ${FIRST}`,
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

      it("counts the first Candidate and Decision line of a section only, and a repeated Definition line is part of the definition", () => {
        expect.hasAssertions();

        const [row] = rowsOf(
          file(
            "## 1. unnew",
            `- Candidate: ${FIRST}`,
            `- Candidate: ${SECOND}`,
            "- Decision: rejected",
            "- Decision: approved",
            "- Definition: One.",
            "- Definition: Two.",
          ),
        );

        expect(row).toMatchObject({
          candidateId: FIRST,
          decision: "rejected",
          definition: "One.\n- Definition: Two.",
        });
      });

      it("reports a Decision or Candidate line after the Definition, naming the first one found, instead of reading the row", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. unnew",
            `- Candidate: ${FIRST}`,
            "- Decision: pending",
            "- Definition: Familiar.",
            "- decision: approved",
            `- Candidate: ${SECOND}`,
            "## 2. unsinge",
            `- Candidate: ${SECOND}`,
            "- Decision: rejected",
            "- Definition: Scorched.",
            "  - Decision: approved",
          ),
        );

        expect(issues).toStrictEqual([
          {
            candidateId: FIRST,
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
          file(
            "## 1. unnew",
            `  - Candidate: ${FIRST}`,
            "- Decision: approved",
          ),
        );

        expect(issue?.message).toBe('it has no "- Candidate:" line');
      });

      it("numbers rows by section and lines by the heading, and keeps the rows in order", () => {
        expect.hasAssertions();

        const { entries } = service.parseReview(
          file(
            "## 1. unnew",
            `- Candidate: ${FIRST}`,
            "- Decision: pending",
            "## 2. unsinge",
            `- Candidate: ${SECOND}`,
            "- Decision: maybe",
            "## 3. fairer",
            `- Candidate: ${THIRD}`,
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

      it("reports a Candidate that is missing or not a uuid, and a Decision that is missing or unknown", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. a",
            "- Decision: approved",
            "## 2. b",
            "- Candidate: 12",
            "- Decision: approved",
            "## 3. c",
            `- Candidate: ${FIRST}`,
            "## 4. d",
            `- Candidate: ${SECOND}`,
            "- Decision: Approve",
            "## 5. e",
            `- Candidate: ${THIRD}`,
            "- Decision:",
          ),
        );

        expect(
          issues.map(({ candidateId, message, row }) => [
            row,
            candidateId,
            message,
          ]),
        ).toStrictEqual([
          [1, null, 'it has no "- Candidate:" line'],
          [2, null, 'Candidate "12" is not a uuid'],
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
            `- Candidate: ${FIRST}`,
            "- Decision: approved",
            "- Definition: A thing so odd",
            "## it needs a second line",
            "that goes on.",
            "## 2. unsinge",
            `- Candidate: ${SECOND}`,
            "- Decision: rejected",
          ),
        );

        expect(entries).toStrictEqual([
          expect.objectContaining({
            candidateId: FIRST,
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

      it("rejects the row before a section that has a numbered heading but no Candidate line", () => {
        expect.hasAssertions();

        const issues = issuesOf(
          file(
            "## 1. unnew",
            `- Candidate: ${FIRST}`,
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
          service.parseReview("# Candidate review (sempientor-review 1)\n"),
        ).toStrictEqual({ entries: [], surveyId: null });
      });

      it("refuses a file without the format header or with another version", () => {
        expect.hasAssertions();

        expect(() => service.parseReview("")).toThrow(ReviewFormatError);
        expect(() => service.parseReview("## 1. unnew\n")).toThrow(
          /must start with/,
        );
        expect(() =>
          service.parseReview("# Candidate review (sempientor-review 2)\n"),
        ).toThrow(/Unsupported review format "sempientor-review 2"/);
      });

      it("refuses a header whose Survey is not a uuid", () => {
        expect.hasAssertions();

        expect(() =>
          service.parseReview(
            "# Candidate review (sempientor-review 1)\n- Survey: nope\n",
          ),
        ).toThrow(/Survey "nope" is not a uuid/);
      });
    });

    describe("renderSummary", () => {
      it("renders counts, what awaits a definition and each error, and says when nothing changed", () => {
        expect.hasAssertions();

        const tally = { imported: 1, unchanged: 2, updated: 3 };
        const text = service.renderSummary({
          approved: tally,
          awaitingDefinition: [{ candidateId: FIRST, form: "unnew", row: 2 }],
          changed: false,
          coinages: { recorded: 4, revised: 5 },
          errors: [{ candidateId: null, line: 9, message: "bad", row: 3 }],
          rejected: { imported: 0, unchanged: 0, updated: 0 },
          rows: 6,
          skipped: 7,
          surveyId: null,
        });

        expect(text).toBe(
          [
            "Read 6 rows.",
            "Approved: 1 imported, 3 updated, 2 unchanged",
            "Rejected: 0 imported, 0 updated, 0 unchanged",
            "Pending: 7 skipped",
            "Coinages: 4 recorded, 5 revised",
            `Awaiting a definition: row 2, unnew (${FIRST})`,
            "Error in row 3 (line 9): bad",
            "Errors: 1",
            "Nothing changed.",
          ].join("\n"),
        );
      });

      it("names the survey and says when changes were recorded", () => {
        expect.hasAssertions();

        const empty = { imported: 0, unchanged: 0, updated: 0 };
        const text = service.renderSummary({
          approved: empty,
          awaitingDefinition: [],
          changed: true,
          coinages: { recorded: 0, revised: 0 },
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
