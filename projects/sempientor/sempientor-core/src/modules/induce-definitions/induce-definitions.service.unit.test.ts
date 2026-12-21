import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../model/model.constants";

import { MAX_GLOSS_LENGTH } from "./induce-definitions.constants";
import { InduceDefinitionsService } from "./induce-definitions.service";
import { ClusterAffixSensesService } from "./modules/cluster-affix-senses/cluster-affix-senses.service";

import type { Model } from "../model/model.types";

const service = new InduceDefinitionsService(
  createMock<DataSource>(),
  createMock<Model>(),
  createMock<GraphRunsService>(),
  createMock<ClusterAffixSensesService>(),
);

describe(InduceDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InduceDefinitionsService, {
      mocks: [DataSource, GraphRunsService, ClusterAffixSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(InduceDefinitionsService);
  });

  describe("induce definitions utilities", () => {
    describe("affixLabel", () => {
      it.each([
        ["un", "prefix", "un-"],
        ["er", "suffix", "-er"],
        ["s", "infix", "s"],
      ])("writes %s as a %s: %s", (form, kind, label) => {
        expect(service.affixLabel(form, kind)).toBe(label);
      });
    });

    describe("inducedVersion", () => {
      it("appends the prompt version to the model's", () => {
        expect(service.inducedVersion("openrouter-v1")).toBe(
          "openrouter-v1+prompt-2",
        );
      });
    });

    describe("isTimeout", () => {
      it.each([
        [new DOMException("The operation timed out", "TimeoutError"), true],
        [new DOMException("The operation was aborted", "AbortError"), false],
        [new Error("TimeoutError"), false],
        ["TimeoutError", false],
      ])("reads %s as a timeout: %s", (error, expected) => {
        expect(service.isTimeout(error)).toBe(expected);
      });
    });

    describe("shortenGloss", () => {
      it("puts a gloss on one line and leaves a short one whole", () => {
        expect(service.shortenGloss("  to  undo\n a thing ")).toBe(
          "to undo a thing",
        );
      });

      it("cuts a long gloss to the limit with an ellipsis", () => {
        const shortened = service.shortenGloss(
          "a".repeat(MAX_GLOSS_LENGTH + 30),
        );

        expect(shortened).toHaveLength(MAX_GLOSS_LENGTH);
        expect(shortened.endsWith("…")).toBe(true);
      });
    });

    describe("definitionPrompt", () => {
      const evidence = {
        form: "un",
        kind: "prefix",
        totalWords: 3,
        words: [
          {
            glosses: ["not fair", "not just"],
            lemma: "unfair",
            partOfSpeech: "adj",
          },
          { glosses: [], lemma: "unkind", partOfSpeech: "adj" },
        ],
      };

      it("names the affix, counts the words shown and lists each with its glosses", () => {
        const prompt = service.definitionPrompt(evidence);

        expect(prompt).toContain('English prefix "un-"');
        expect(prompt).toContain("(2 of 3)");
        expect(prompt).toContain("- unfair (adj): not fair; not just");
        expect(prompt).toContain("- unkind (adj): no gloss");
      });

      it("gives the same text for the same evidence", () => {
        expect(service.definitionPrompt(evidence)).toBe(
          service.definitionPrompt({ ...evidence }),
        );
      });
    });
  });
});
