import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExportCandidatesService } from "./export-candidates.service";

import type { CandidateEvidence } from "./export-candidates.types";

const ID = "11111111-1111-4111-8111-111111111111";

/** A fully assayed candidate, overridden per test. */
const candidate = (
  overrides: Partial<CandidateEvidence>,
): CandidateEvidence => ({
  attestationSource: null,
  attestationVerdict: "passed",
  cell: null,
  currentDecision: null,
  currentDefinition: null,
  form: "unnew",
  formVerdict: "passed",
  id: ID,
  meaningAt: new Date("2026-12-01T10:00:00.000Z"),
  meaningVerdict: "passed",
  model: "judge",
  modelVersion: "v1",
  occupancies: 0,
  parts: [
    { definition: "not\n  yet", form: "un", kind: "prefix" },
    { definition: null, form: "new", kind: "root" },
  ],
  support: 3,
  ...overrides,
});

describe(ExportCandidatesService, () => {
  let service: ExportCandidatesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ExportCandidatesService, {
      mocks: [DataSource],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ExportCandidatesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ExportCandidatesService);
  });

  describe("export candidates utilities", () => {
    describe("renderCandidate", () => {
      it("renders an empty cell's bounds and nearest senses in place of parts", () => {
        const text = service.renderCandidate(
          candidate({
            cell: {
              bounds: [
                { axis: "size", bin: 2, bins: 5, from: -0.2, to: 0.4 },
                { axis: "heat\nlevel", bin: 5, bins: 5, from: 0.5, to: 1 },
              ],
              neighbors: [
                { distance: 0.25, lemma: "king", partOfSpeech: "noun" },
                { distance: 1, lemma: "warm", partOfSpeech: "adj" },
              ],
            },
            form: "size:2/5 | heat level:5/5",
            parts: [],
          }),
          1,
        );

        expect(text).toContain("## 1. size:2/5 | heat level:5/5");
        expect(text).toContain(
          [
            "- Cell:",
            "  - size: bin 2 of 5, from -0.200 to 0.400",
            "  - heat level: bin 5 of 5, from 0.500 to 1.000",
            "- Nearest senses:",
            "  - king (noun), 0.250 away",
            "  - warm (adj), 1.000 away",
          ].join("\n"),
        );
        expect(text).not.toContain("- Parts:");
      });

      it("keeps a heading on one line when a form carries a line break", () => {
        const [heading, blank] = service
          .renderCandidate(
            candidate({ form: "heat\nlevel:5/5 |\r\nsize:2/5" }),
            3,
          )
          .split("\n");

        expect([heading, blank]).toStrictEqual([
          "## 3. heat level:5/5 | size:2/5",
          "",
        ]);
      });

      it("renders every piece of evidence and an undecided decision", () => {
        expect(service.renderCandidate(candidate({}), 4)).toBe(
          [
            "## 4. unnew",
            "",
            `- Candidate: ${ID}`,
            "- Parts:",
            "  - un (prefix): not yet",
            "  - new (root)",
            "- Form assay: passed",
            "- Attestation assay: passed",
            "- Attestation source: none",
            "- Occupancies: 0",
            "- Support: 3",
            "- Meaning verdict: passed (judge v1, 2026-12-01T10:00:00.000Z)",
            "- Decision: pending",
            "- Definition:",
            "",
          ].join("\n"),
        );
      });

      it("prefills the current decision and definition", () => {
        const text = service.renderCandidate(
          candidate({
            currentDecision: "approved",
            currentDefinition: "Not new.",
          }),
          1,
        );

        expect(text).toContain(
          "- Decision: approved\n- Definition: Not new.\n",
        );
      });

      it("marks assays not yet run and an unjudged meaning", () => {
        const text = service.renderCandidate(
          candidate({
            attestationVerdict: null,
            formVerdict: null,
            meaningAt: null,
            meaningVerdict: null,
          }),
          1,
        );

        expect(text).toContain("- Form assay: pending");
        expect(text).toContain("- Attestation assay: pending");
        expect(text).toContain("- Meaning verdict: none");
      });

      it("names an unknown time when a verdict carries none", () => {
        expect(
          service.renderCandidate(candidate({ meaningAt: null }), 1),
        ).toContain("(judge v1, unknown time)");
      });
    });

    describe("renderReview", () => {
      it("numbers ranks from the offset", () => {
        const text = service.renderReview({
          candidates: [candidate({})],
          offset: 9,
          surveyId: ID,
          total: 12,
        });

        expect(text).toContain(
          "- Exported: 1 of 12 surviving candidates, from rank 10",
        );
        expect(text).toContain("## 10. unnew");
      });

      it("renders a header alone for an empty batch", () => {
        const text = service.renderReview({
          candidates: [],
          offset: 0,
          surveyId: ID,
          total: 0,
        });

        expect(text).toContain(
          "- Exported: 0 of 0 surviving candidates, from rank 1",
        );
        expect(text).not.toContain("## ");
      });

      it("says the rank is past the end instead of counting zero of zero", () => {
        const text = service.renderReview({
          candidates: [],
          offset: 100,
          surveyId: ID,
          total: 5,
        });

        expect(text).toContain(
          "- Exported: none, rank 101 is past the 5 surviving candidates",
        );
      });
    });
  });
});
