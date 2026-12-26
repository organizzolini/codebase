import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EscapeMarkdownService } from "../render-dictionary/modules/escape-markdown/escape-markdown.service";

import { RenderSummariesService } from "./render-summaries.service";

import type { SurveyCounts } from "./render-summaries.types";

const service = new RenderSummariesService(
  createMock<DataSource>(),
  new EscapeMarkdownService(),
);

/** A survey of ten unjudged readings, varied per test. */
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

describe(RenderSummariesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderSummariesService, {
      mocks: [DataSource],
      providers: [EscapeMarkdownService],
    });

    expect(instance).toBeInstanceOf(RenderSummariesService);
  });

  describe("render summaries utilities", () => {
    describe("canonicalJson", () => {
      it("orders keys at every depth, so equal values give equal text", () => {
        expect(service.canonicalJson({ a: [1], b: { c: 2, d: 1 } })).toBe(
          service.canonicalJson({ a: [1], b: { c: 2, d: 1 } }),
        );
      });

      it("writes a value JSON cannot hold as null", () => {
        expect(service.canonicalJson(undefined)).toBe("null");
      });
    });

    describe("surveyState", () => {
      it("is empty with no readings, untried with none judged, partial, then judged", () => {
        expect(service.surveyState({ ...BASE, generated: 0 })).toBe("empty");
        expect(service.surveyState(BASE)).toBe("untried");
        expect(service.surveyState({ ...BASE, judged: 4 })).toBe("partial");
        expect(service.surveyState({ ...BASE, judged: 10 })).toBe("judged");
      });
    });

    describe("surveySlug", () => {
      it("names a survey by its kind and a hash that ignores parameter order", () => {
        const slug = service.surveySlug(BASE);

        expect(slug).toMatch(/^morphological-[0-9a-z]{13}$/u);
        expect(
          service.surveySlug({ ...BASE, parameters: { a: 1, b: 2 } }),
        ).toBe(service.surveySlug({ ...BASE, parameters: { a: 1, b: 2 } }));
      });
    });

    describe("renderSurvey", () => {
      it("counts readings by flag and by review decision", () => {
        const text = service.renderSurvey({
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
        const text = service.renderSurvey({
          ...BASE,
          awaitingReview: 0,
          generated: 0,
        });

        expect(text).toContain("- Status: Found no readings.");
        expect(text).toContain("Found no readings: the survey composed none.");
      });

      it("says one reading in the singular", () => {
        expect(service.renderSurvey({ ...BASE, generated: 1 })).toContain(
          "- Generated: 1 reading\n",
        );
      });

      it("says a survey with no parameters has none", () => {
        expect(service.renderSurvey({ ...BASE, parameters: {} })).toContain(
          "None recorded.",
        );
      });
    });

    describe("renderSummaries", () => {
      it("writes the index first, then one file per survey", () => {
        const { count, files } = service.summaryFiles([BASE]);

        expect(count).toBe(1);
        expect(files.map(({ name }) => name)).toStrictEqual([
          "index.md",
          `${service.surveySlug(BASE)}.md`,
        ]);
        expect(files[0]?.text).toContain(
          `- [${service.surveySlug(BASE)}](${service.surveySlug(BASE)}.md): morphological survey (language: en), 10 readings. Not judged: no reading has a meaning judgment.`,
        );
      });

      it("lists no survey in an index that says so", () => {
        const { files } = service.summaryFiles([]);

        expect(files[0]?.text).toContain("No surveys have been recorded yet.");
      });
    });

    describe("index and parameter text", () => {
      it("escapes a parameter that carries Markdown", () => {
        expect(
          service.renderSurvey({
            ...BASE,
            parameters: { "# k": "*x* <b> [l](u)" },
          }),
        ).toContain(String.raw`- \# k: \*x\* \<b\> \[l\](u)`);
      });

      it("shows empty and non-text parameter values", () => {
        const text = service.renderSurvey({
          ...BASE,
          parameters: { depth: 2, form: "", list: [1, "a"] },
        });

        expect(text).toContain('- depth: 2\n- form: ""\n- list: \\[1,"a"\\]');
      });

      it("counts the index cap in code points and never leaves half an astral character", () => {
        const { files } = service.summaryFiles([
          { ...BASE, parameters: { note: "𝒜".repeat(200) } },
          { ...BASE, parameters: { a: `${"x".repeat(115)}𝒜𝒜𝒜` } },
        ]);
        const text = files[0]?.text ?? "";

        expect(text).toContain(`(note: ${"𝒜".repeat(113)}…)`);
        expect(text).toContain(`(a: ${"x".repeat(115)}𝒜…)`);
        expect(text).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/u);
        expect(text).not.toMatch(/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u);
      });

      it("tells two surveys apart in the index by their parameters, escaped and capped", () => {
        const { files } = service.summaryFiles([
          { ...BASE, parameters: { depth: 1, language: "en" } },
          { ...BASE, parameters: { depth: 2, language: "en" } },
          { ...BASE, parameters: { note: `*${"x".repeat(300)}` } },
          { ...BASE, parameters: {} },
        ]);
        const lines = (files[0]?.text ?? "")
          .split("\n")
          .filter((line) => line.startsWith("- ["));

        expect(lines.at(-1)).toContain("morphological survey, 10 readings");
        expect(
          lines.some((line) => line.includes("(depth: 1, language: en)")),
        ).toBe(true);
        expect(
          lines.some((line) => line.includes("(depth: 2, language: en)")),
        ).toBe(true);
        expect(lines.find((line) => line.includes("note:"))).toMatch(
          /\(note: \\\*x+…\), 10 readings/u,
        );
      });
    });
  });
});
