import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../../../resumable-lines/resumable-lines.service";
import { AssayCandidatesService } from "../assay-candidates/assay-candidates.service";

import { AttestCandidatesService } from "./attest-candidates.service";

const ID = "019b0000-0000-7000-8000-000000000001";

describe(AttestCandidatesService, () => {
  let service: AttestCandidatesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(AttestCandidatesService, {
      mocks: [AssayCandidatesService, DataSource, ResumableLinesService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttestCandidatesService, {
      mocks: [AssayCandidatesService, DataSource, ResumableLinesService],
    });

    expect(instance).toBeInstanceOf(AttestCandidatesService);
  });

  describe("attest candidates utilities", () => {
    describe("toVerdict", () => {
      it.each([
        [true, true, { candidateId: ID, source: "both", verdict: "failed" }],
        [
          true,
          false,
          { candidateId: ID, source: "lexicon", verdict: "failed" },
        ],
        [false, true, { candidateId: ID, source: "corpus", verdict: "failed" }],
        [false, false, { candidateId: ID, verdict: "passed" }],
      ])("lexicon %s and corpus %s", (lexicon, corpus, verdict) => {
        expect(
          service.toVerdict({ candidateId: ID, corpus, lexicon }),
        ).toStrictEqual(verdict);
      });
    });

    describe("tally", () => {
      it("counts each finding under what attested it", () => {
        const empty = {
          assayed: 0,
          both: 0,
          corpusOnly: 0,
          lexiconOnly: 0,
          passed: 0,
        };

        expect(
          service.tally(empty, [
            { candidateId: ID, corpus: true, lexicon: true },
            { candidateId: ID, corpus: true, lexicon: false },
            { candidateId: ID, corpus: false, lexicon: true },
            { candidateId: ID, corpus: false, lexicon: false },
            { candidateId: ID, corpus: false, lexicon: false },
          ]),
        ).toStrictEqual({
          assayed: 5,
          both: 1,
          corpusOnly: 1,
          lexiconOnly: 1,
          passed: 2,
        });
      });
    });

    describe("parseFrequencyLine", () => {
      it("reads a word and its count", () => {
        expect(service.parseFrequencyLine("unfasten\t2")).toStrictEqual({
          kind: "row",
          occurrences: 2,
          word: "unfasten",
        });
      });

      it("trims the word and the count", () => {
        expect(service.parseFrequencyLine(" Unseemly \t 1 ")).toStrictEqual({
          kind: "row",
          occurrences: 1,
          word: "Unseemly",
        });
      });

      it("calls a blank line blank", () => {
        expect(service.parseFrequencyLine("  ")).toStrictEqual({
          kind: "blank",
        });
      });

      it.each([
        ["no tab", "unfasten 2"],
        ["no count", "unfasten\t"],
        ["no word", "\t2"],
        ["a fractional count", "unfasten\t2.5"],
        ["a negative count", "unfasten\t-2"],
        ["a count past the safe integers", "unfasten\t99999999999999999999"],
        ["a third column", "unfasten\t2\t7"],
      ])("calls a line with %s malformed", (_reason, line) => {
        expect(service.parseFrequencyLine(line)).toStrictEqual({
          kind: "malformed",
        });
      });
    });

    describe("addLoadSummaries", () => {
      it("adds the counts and keeps the first resume point", () => {
        expect(
          service.addLoadSummaries(
            { linesRead: 2, malformed: 1, resumedFrom: 5, rowsWritten: 1 },
            { linesRead: 3, malformed: 0, resumedFrom: 0, rowsWritten: 3 },
          ),
        ).toStrictEqual({
          linesRead: 5,
          malformed: 1,
          resumedFrom: 5,
          rowsWritten: 4,
        });
      });
    });
  });
});
