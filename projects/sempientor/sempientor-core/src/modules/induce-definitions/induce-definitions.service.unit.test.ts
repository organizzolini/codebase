import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../model/model.constants";

import {
  DEFINED_SENSES_SQL,
  MAX_GLOSS_LENGTH,
  PENDING_SENSES_SQL,
  SENSE_WORDS_SQL,
} from "./induce-definitions.constants";
import { InduceDefinitionsService } from "./induce-definitions.service";

import type { Model } from "../model/model.types";

/** What one induction run asked the model and stored. */
interface Induction {
  readonly prompt: string;
  readonly version: null | string;
  readonly writeParameters: unknown[];
}

/** One word of the sense's evidence, as the database returns it. */
interface WordRow {
  readonly glosses: string[];
  readonly lemma: string;
  readonly partOfSpeech: string;
  readonly totalWords: string;
}

/** Runs one pending sense of the affix through the service with canned rows. */
async function induceOne(
  affix: { form: string; kind: string },
  words: readonly WordRow[],
  generationVersion = "openrouter-v1",
): Promise<Induction> {
  const prompts: string[] = [];
  let writeParameters: unknown[] = [];
  const model = createMock<Model>({
    generationModel: "test/model",
    generationVersion,
  });

  model.generateStructured.mockImplementation(
    async (_tier: unknown, _schema: unknown, prompt: string) => {
      // The database answers on a later tick.
      await Promise.resolve();

      prompts.push(prompt);

      return { output: { definition: "adds meaning" } } as never;
    },
  );

  const dataSource = createMock<DataSource>();

  dataSource.query.mockImplementation(
    async (sql: string, parameters?: unknown) => {
      // The database answers on a later tick.
      await Promise.resolve();

      if (sql === PENDING_SENSES_SQL) {
        return [{ ...affix, id: "sense", position: 0 }];
      }

      if (sql === DEFINED_SENSES_SQL) {
        return [{ count: "0" }];
      }

      if (sql === SENSE_WORDS_SQL) {
        return [...words];
      }

      writeParameters = Array.isArray(parameters) ? parameters : [];

      return [[{ id: "sense" }], 1];
    },
  );

  const summary = await new InduceDefinitionsService(
    dataSource,
    model,
  ).induceDefinitions();

  return {
    prompt: prompts[0] ?? "",
    version: summary.version,
    writeParameters,
  };
}

describe(InduceDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InduceDefinitionsService, {
      mocks: [DataSource],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(InduceDefinitionsService);
  });

  describe("the affix label", () => {
    it.each([
      ["un", "prefix", 'English prefix "un-"'],
      ["er", "suffix", 'English suffix "-er"'],
      ["s", "infix", 'English infix "s"'],
    ])("writes %s as a %s in the prompt: %s", async (form, kind, written) => {
      const { prompt } = await induceOne({ form, kind }, [
        { glosses: [], lemma: "word", partOfSpeech: "noun", totalWords: "1" },
      ]);

      expect(prompt).toContain(written);
    });
  });

  describe("the stored version", () => {
    it("appends the prompt version to the model's", async () => {
      const { version, writeParameters } = await induceOne(
        { form: "un", kind: "prefix" },
        [{ glosses: [], lemma: "undo", partOfSpeech: "verb", totalWords: "1" }],
      );

      expect(version).toBe("openrouter-v1+prompt-2");
      expect(writeParameters[3]).toBe("openrouter-v1+prompt-2");
    });
  });

  describe("the shortened gloss", () => {
    const evidence = (gloss: string): WordRow[] => [
      {
        glosses: [gloss],
        lemma: "undo",
        partOfSpeech: "verb",
        totalWords: "1",
      },
    ];

    it("puts a gloss on one line and leaves a short one whole", async () => {
      const { prompt } = await induceOne(
        { form: "un", kind: "prefix" },
        evidence("  to  undo\n a thing "),
      );

      expect(prompt.endsWith("- undo (verb): to undo a thing")).toBe(true);
    });

    it("cuts a long gloss to the limit with an ellipsis", async () => {
      const { prompt } = await induceOne(
        { form: "un", kind: "prefix" },
        evidence("a".repeat(MAX_GLOSS_LENGTH + 30)),
      );
      const [shortened = ""] = prompt.split("\n").slice(-1);
      const gloss = shortened.replace("- undo (verb): ", "");

      expect(gloss).toHaveLength(MAX_GLOSS_LENGTH);
      expect(gloss.endsWith("…")).toBe(true);
    });
  });

  describe("the definition prompt", () => {
    const rows: WordRow[] = [
      {
        glosses: ["not fair", "not just"],
        lemma: "unfair",
        partOfSpeech: "adj",
        totalWords: "3",
      },
      { glosses: [], lemma: "unkind", partOfSpeech: "adj", totalWords: "3" },
    ];

    it("names the affix, counts the words shown and lists each with its glosses", async () => {
      const { prompt } = await induceOne({ form: "un", kind: "prefix" }, rows);

      expect(prompt)
        .toBe(`You are a lexicographer. Define one sense of the English prefix "un-".
Say what the affix adds to a word, in the way a dictionary does, such as "one who does X" or "not X".
Use at most twenty words. Do not repeat the affix, list examples or quote the words below.

Words that bear this sense (2 of 3), with their dictionary glosses:
- unfair (adj): not fair; not just
- unkind (adj): no gloss`);
    });

    it("gives the same text for the same evidence", async () => {
      const first = await induceOne({ form: "un", kind: "prefix" }, rows);
      const second = await induceOne({ form: "un", kind: "prefix" }, [...rows]);

      expect(first.prompt).toBe(second.prompt);
    });
  });
});
