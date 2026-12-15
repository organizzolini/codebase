import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderSummariesService } from "./render-summaries.service";

import type { SurveyCounts } from "./render-summaries.types";

/** A survey of ten candidates nothing has judged, which each test varies. */
const BASE: SurveyCounts = {
  approved: 0,
  attestationFailed: 0,
  attestationPassed: 0,
  awaitingReview: 0,
  coinages: 0,
  eligible: 0,
  formFailed: 0,
  formPassed: 0,
  generated: 10,
  kind: "morphological",
  meaningFailed: 0,
  meaningPassed: 0,
  occupied: 0,
  parameters: { language: "en" },
  rejected: 0,
};

/** Keys out of order at two depths and in a list. */
const UNSORTED = '{"e":[{"g":5,"f":4}],"b":{"d":3,"c":2},"a":1}';

/** The same value with every key in order. */
const SORTED = '{"a":1,"b":{"c":2,"d":3},"e":[{"f":4,"g":5}]}';

describe(RenderSummariesService, () => {
  let service: RenderSummariesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RenderSummariesService, {
      mocks: [DataSource],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderSummariesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(RenderSummariesService);
  });

  describe("render summaries utilities", () => {
    describe("canonicalJson", () => {
      it("orders keys at every depth, so equal values give equal text", () => {
        const unsorted: unknown = JSON.parse(UNSORTED);
        const sorted: unknown = JSON.parse(SORTED);

        expect(service.canonicalJson(unsorted)).toBe(
          service.canonicalJson(sorted),
        );
        expect(service.canonicalJson(unsorted)).toBe(
          '{"a":1,"b":{"c":2,"d":3},"e":[{"f":4,"g":5}]}',
        );
      });

      it("writes a value JSON cannot hold as null", () => {
        expect(service.canonicalJson(undefined)).toBe("null");
      });
    });

    describe("describeStage", () => {
      it.each([
        [{ failed: 0, passed: 0, total: 0 }, "nothing"],
        [
          { failed: 0, passed: 0, total: 4 },
          "Not run: none of the 4 has been judged.",
        ],
        [{ failed: 1, passed: 0, total: 1 }, "The 1 failed."],
        [{ failed: 0, passed: 1, total: 1 }, "The 1 passed."],
        [{ failed: 4, passed: 0, total: 4 }, "All 4 failed."],
        [{ failed: 0, passed: 4, total: 4 }, "All 4 passed."],
        [{ failed: 1, passed: 3, total: 4 }, "3 passed, 1 failed."],
        [
          { failed: 1, passed: 2, total: 4 },
          "2 passed, 1 failed, 1 not yet run.",
        ],
      ])("says %j as %j", (counts, text) => {
        expect(service.describeStage(counts, "nothing")).toBe(text);
      });
    });

    describe("surveyState", () => {
      it.each([
        [{ generated: 0 }, "empty"],
        [{ parameters: { survey: "phonotactic" } }, "inapplicable"],
        [{ parameters: { survey: "semantic" } }, "inapplicable"],
        [{}, "untried"],
        [{ formFailed: 10, formPassed: 0 }, "partial"],
        [
          {
            attestationPassed: 10,
            eligible: 10,
            formPassed: 10,
            meaningPassed: 10,
          },
          "assayed",
        ],
        [{ attestationFailed: 10, formFailed: 10 }, "assayed"],
      ])("reads %j as %j", (change, state) => {
        expect(service.surveyState({ ...BASE, ...change })).toBe(state);
      });
    });

    describe("surveySlug", () => {
      it("names a survey by its label and a hash of its kind and parameters", () => {
        expect(service.surveySlug(BASE)).toMatch(
          /^morphological-[\da-z]{13}$/u,
        );
        expect(
          service.surveySlug({ ...BASE, parameters: { language: "fr" } }),
        ).not.toBe(service.surveySlug(BASE));
      });

      it("ignores the order of the parameters", () => {
        const unsorted = JSON.parse(UNSORTED) as Record<string, unknown>;
        const sorted = JSON.parse(SORTED) as Record<string, unknown>;

        expect(service.surveySlug({ ...BASE, parameters: unsorted })).toBe(
          service.surveySlug({ ...BASE, parameters: sorted }),
        );
      });

      it("labels a semantic survey by its marker", () => {
        expect(
          service.surveySlug({ ...BASE, parameters: { survey: "semantic" } }),
        ).toMatch(/^semantic-/u);
      });

      it("labels a phonotactic survey by its marker", () => {
        expect(
          service.surveySlug({
            ...BASE,
            parameters: { survey: "phonotactic" },
          }),
        ).toMatch(/^phonotactic-/u);
      });
    });

    describe("renderSurvey", () => {
      const SEMANTIC = { ...BASE, parameters: { survey: "semantic" } };

      it("says a semantic survey generated empty cells, with its grid when it has one, and that assays do not apply", () => {
        const withGrid = service.renderSurvey({
          ...SEMANTIC,
          grid: { cells: 16, occupied: 6 },
        });

        expect(withGrid).toContain("# Semantic survey");
        expect(withGrid).toContain(
          "- Generated: 10 candidates, each an empty cell",
        );
        expect(withGrid).toContain(
          "- Cells in the grid: 16, of which 6 hold a sense and 10 are empty",
        );
        expect(withGrid).toContain("Assays do not apply: a semantic survey");
        expect(withGrid).not.toContain("Occupied by an attested word");
        expect(withGrid).not.toContain("a phonotactic survey");
      });

      it("leaves the grid out when none was recorded", () => {
        for (const text of [
          service.renderSurvey({ ...SEMANTIC, grid: null }),
          service.renderSurvey(SEMANTIC),
        ]) {
          expect(text).toContain(
            "- Generated: 10 candidates, each an empty cell",
          );
          expect(text).not.toContain("Cells in the grid");
        }
      });

      it("points under the title at the license record one folder up", () => {
        expect(service.renderSurvey(BASE)).toContain(
          "\n\nSource and license: see [LICENSE.md](../LICENSE.md).\n\n- Kind:",
        );
      });

      it("says a survey with no parameters has none", () => {
        expect(service.renderSurvey({ ...BASE, parameters: {} })).toContain(
          "## Parameters\n\nNone recorded.",
        );
      });

      it("shows empty and non-text parameter values", () => {
        const text = service.renderSurvey({
          ...BASE,
          parameters: { depth: 2, form: "", list: [1, "a"] },
        });

        expect(text).toContain('- depth: 2\n- form: ""\n- list: \\[1,"a"\\]');
      });

      it("escapes a parameter that carries Markdown", () => {
        expect(
          service.renderSurvey({
            ...BASE,
            parameters: { "# k": "*x* <b> [l](u)" },
          }),
        ).toContain(String.raw`- \# k: \*x\* \<b\> \[l\](u)`);
      });

      it("says a single candidate in the singular", () => {
        expect(
          service.renderSurvey({ ...BASE, generated: 1, occupied: 1 }),
        ).toContain(
          "- Generated: 1 candidate\n- Occupied by an attested word: 1 candidate\n",
        );
      });
    });

    describe("renderSurveySummaries", () => {
      it("keeps two surveys that order alike, as the pure function allows", () => {
        expect(service.renderSurveySummaries([BASE, BASE]).files).toHaveLength(
          3,
        );
      });

      it("counts the index cap in code points and never leaves half an astral character", () => {
        const { files } = service.renderSurveySummaries([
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
        const { files } = service.renderSurveySummaries([
          { ...BASE, parameters: { depth: 1, language: "en" } },
          { ...BASE, parameters: { depth: 2, language: "en" } },
          { ...BASE, parameters: { note: `*${"x".repeat(300)}` } },
          { ...BASE, parameters: {} },
        ]);
        const lines = (files[0]?.text ?? "")
          .split("\n")
          .filter((line) => line.startsWith("- ["));

        expect(lines.at(-1)).toContain("morphological survey, 10 candidates");
        expect(
          lines.some((line) => line.includes("(depth: 1, language: en)")),
        ).toBe(true);
        expect(
          lines.some((line) => line.includes("(depth: 2, language: en)")),
        ).toBe(true);
        expect(lines.find((line) => line.includes("note:"))).toMatch(
          /\(note: \\\*x+…\), 10 candidates/u,
        );
      });

      it("waits on the earlier assays rather than saying nothing passed them", () => {
        const waiting = service.renderSurvey({
          ...BASE,
          formFailed: 7,
          formPassed: 3,
        });
        const failed = service.renderSurvey({
          ...BASE,
          attestationFailed: 10,
          formFailed: 10,
        });

        expect(waiting).toContain(
          "- Meaning blocking: Waiting on form blocking and attestation.",
        );
        expect(failed).toContain(
          "- Meaning blocking: Nothing to judge: no candidate has passed both",
        );
      });

      it("points the index at the license record too", () => {
        expect(service.renderSurveySummaries([]).files[0]?.text).toContain(
          "\n\nSource and license: see [LICENSE.md](../LICENSE.md).\n\n- Surveys:",
        );
      });

      it("lists no survey in an index that says so", () => {
        const { count, files } = service.renderSurveySummaries([]);

        expect(count).toBe(0);
        expect(files).toHaveLength(1);
        expect(files[0]?.text).toContain(
          "- Surveys: 0\n\nNo surveys have been recorded yet.",
        );
      });

      it("orders surveys by label and parameters whatever order they arrive in", () => {
        const surveys = [
          { ...BASE, parameters: { language: "fr" } },
          { ...BASE, parameters: { survey: "phonotactic" } },
          { ...BASE, parameters: { language: "de" } },
          { ...BASE, kind: "other", parameters: { language: "de" } },
        ];
        const forward = service.renderSurveySummaries(surveys);
        const backward = service.renderSurveySummaries(surveys.toReversed());

        expect(backward).toStrictEqual(forward);
        expect(
          forward.files.map(({ name }) => name.split("-")[0]),
        ).toStrictEqual([
          "index.md",
          "morphological",
          "morphological",
          "other",
          "phonotactic",
        ]);
      });
    });
  });
});
