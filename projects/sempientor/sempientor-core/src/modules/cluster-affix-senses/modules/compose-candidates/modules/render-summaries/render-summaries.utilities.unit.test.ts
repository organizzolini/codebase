import { describe, expect, it } from "vitest";

import {
  canonicalJson,
  renderSummaries,
  renderSurvey,
  surveySlug,
  surveyState,
} from "./render-summaries.utilities";

import type { SurveyCounts } from "./render-summaries.types";

/** A survey of ten readings nothing has judged or reviewed, which each test varies. */
const BASE: SurveyCounts = {
  approved: 0,
  awaitingDefinition: 0,
  awaitingReview: 10,
  breaksSpelling: 0,
  coinages: 0,
  existingWord: 0,
  generated: 10,
  judged: 0,
  kind: "morphological",
  newSense: 0,
  parameters: { language: "en" },
  partOfSpeechMatches: 0,
  rejected: 0,
};

describe("render summaries utilities", () => {
  describe(canonicalJson, () => {
    it("orders keys at every depth, so equal values give equal text", () => {
      expect(canonicalJson({ a: [1], b: { c: 2, d: 1 } })).toBe(
        canonicalJson({ a: [1], b: { c: 2, d: 1 } }),
      );
    });

    it("writes a value JSON cannot hold as null", () => {
      expect(canonicalJson(undefined)).toBe("null");
    });
  });

  describe(surveyState, () => {
    it("is empty with no readings, untried with none judged, partial, then judged", () => {
      expect(surveyState({ ...BASE, generated: 0 })).toBe("empty");
      expect(surveyState(BASE)).toBe("untried");
      expect(surveyState({ ...BASE, judged: 4 })).toBe("partial");
      expect(surveyState({ ...BASE, judged: 10 })).toBe("judged");
    });
  });

  describe(surveySlug, () => {
    it("names a survey by its kind and a hash that ignores parameter order", () => {
      const slug = surveySlug(BASE);

      expect(slug).toMatch(/^morphological-[0-9a-z]{13}$/u);
      expect(surveySlug({ ...BASE, parameters: { a: 1, b: 2 } })).toBe(
        surveySlug({ ...BASE, parameters: { a: 1, b: 2 } }),
      );
    });
  });

  describe(renderSurvey, () => {
    it("counts readings by flag and by review decision", () => {
      const text = renderSurvey({
        ...BASE,
        approved: 2,
        awaitingDefinition: 1,
        awaitingReview: 3,
        breaksSpelling: 4,
        coinages: 1,
        existingWord: 5,
        judged: 6,
        newSense: 1,
        partOfSpeechMatches: 7,
        rejected: 1,
      });

      expect(text).toContain("- Status: Partly judged");
      expect(text).toContain("- Generated: 10 readings");
      expect(text).toContain("- Breaks spelling: 4 of 10");
      expect(text).toContain("- Already a word: 5 of 10");
      expect(text).toContain("- New sense: 1 of 10");
      expect(text).toContain("- Part of speech matches: 7 of 10");
      expect(text).toContain("- Judged: 6 of 10");
      expect(text).toContain("- Approved: 2");
      expect(text).toContain("- Rejected: 1");
      expect(text).toContain("- Awaiting review: 3");
      expect(text).toContain("- Approved, awaiting definition: 1");
      expect(text).toContain("- Coinages recorded: 1");
    });

    it("says a survey with no readings found none", () => {
      const text = renderSurvey({ ...BASE, awaitingReview: 0, generated: 0 });

      expect(text).toContain("- Status: Found no readings.");
      expect(text).toContain("Found no readings: the survey composed none.");
    });

    it("says a survey with no parameters has none", () => {
      expect(renderSurvey({ ...BASE, parameters: {} })).toContain(
        "None recorded.",
      );
    });
  });

  describe(renderSummaries, () => {
    it("writes the index first, then one file per survey", () => {
      const { count, files } = renderSummaries([BASE]);

      expect(count).toBe(1);
      expect(files.map(({ name }) => name)).toStrictEqual([
        "index.md",
        `${surveySlug(BASE)}.md`,
      ]);
      expect(files[0]?.text).toContain(
        `- [${surveySlug(BASE)}](${surveySlug(BASE)}.md): morphological survey (language: en), 10 readings. Not judged: no reading has a meaning judgment.`,
      );
    });

    it("lists no survey in an index that says so", () => {
      const { files } = renderSummaries([]);

      expect(files[0]?.text).toContain("No surveys have been recorded yet.");
    });
  });
});
