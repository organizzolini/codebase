import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExportCoinagesService } from "./export-coinages.service";

import type { CoinageEvidence } from "./export-coinages.types";

const service = new ExportCoinagesService(createMock<DataSource>());

/** A reading with every field set to a plain default, overridable per test. */
function reading(overrides: Partial<CoinageEvidence> = {}): CoinageEvidence {
  return {
    breaksSpelling: false,
    definition: null,
    familiarity: 0.5,
    form: "unhappy",
    id: "reading-1",
    judgeRating: 0.5,
    meaningVerdict: null,
    newSense: false,
    partOfSpeechMatches: false,
    parts: [
      { definition: null, form: "un", kind: "prefix" },
      { definition: "sad", form: "happy", kind: "root" },
    ],
    productivity: 0.25,
    reviewDecision: null,
    score: 0.5,
    typicality: 0.75,
    wordId: null,
    ...overrides,
  };
}

describe(ExportCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ExportCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ExportCoinagesService);
  });

  describe("export coinages utilities", () => {
    describe("renderCoinage", () => {
      it("renders a reading's heading, id, score, flags, parts and decision", () => {
        const text = service.renderCoinage(
          reading({
            meaningVerdict: "passed",
            newSense: true,
            partOfSpeechMatches: true,
            score: 0.4,
          }),
          3,
        );

        expect(text).toBe(
          [
            "## 3. unhappy",
            "",
            "- Coinage: reading-1",
            "- Score: 0.400",
            "- Flags: new sense, part of speech matches",
            "- Parts:",
            "  - un (prefix)",
            "  - happy (root): sad",
            "- Meaning verdict: passed",
            "- Judge rating: 0.500",
            "- Decision: pending",
            "- Definition:",
            "",
          ].join("\n"),
        );
      });

      it("shows an existing word and a decided definition", () => {
        const text = service.renderCoinage(
          reading({
            breaksSpelling: true,
            definition: "not happy",
            reviewDecision: "approved",
            wordId: "word-1",
          }),
          1,
        );

        expect(text).toContain("- Flags: breaks spelling, existing word");
        expect(text).toContain("- Decision: approved");
        expect(text).toContain("- Definition: not happy");
      });

      it("says none for flags that do not hold and for an unjudged reading", () => {
        const text = service.renderCoinage(reading(), 1);

        expect(text).toContain("- Flags: none");
        expect(text).toContain("- Meaning verdict: none");
      });
    });

    describe("renderReview", () => {
      it("writes the header, then one section per reading from its offset", () => {
        const text = service.renderReview({
          coinages: [reading({ id: "a" }), reading({ id: "b" })],
          offset: 4,
          surveyId: "survey-1",
          total: 9,
        });

        expect(text.split("\n").slice(0, 6)).toStrictEqual([
          "# Coinage review (sempientor-review 1)",
          "",
          "- Survey: survey-1",
          "- Exported: 2 of 9 surviving coinages, from rank 5",
          "",
          "Set each Decision to approved, rejected or pending, and write a Definition",
        ]);
        expect(text).toContain("## 5. unhappy");
        expect(text).toContain("## 6. unhappy");
      });

      it("says when the offset is past the end", () => {
        const text = service.renderReview({
          coinages: [],
          offset: 10,
          surveyId: "survey-1",
          total: 3,
        });

        expect(text).toContain(
          "- Exported: none, rank 11 is past the 3 surviving coinages",
        );
      });
    });
  });
});
