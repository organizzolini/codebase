import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SEMANT_NOTES } from "../../semant.constants";

import { SelectReadingsService } from "./select-readings.service";

import type {
  MorphemeSequence,
  WordSense,
} from "../morphemize-word/morphemize-word.types";
import type { SynthesizedDefinitions } from "../synthesize-definitions/synthesize-definitions.types";

/** A lexicon sense with the given gloss, position and entry. */
function wordSense(
  gloss: string,
  position: number,
  partOfSpeech = "adj",
  etymologyNumber = 0,
): WordSense {
  return {
    etymologyNumber,
    examples: [],
    gloss,
    partOfSpeech,
    position,
    senseId: `s${String(position)}`,
    source: "lexicon",
    wordId: "w",
  };
}

const SEQUENCE: MorphemeSequence = {
  affixUsage: 2,
  morphemes: [
    {
      form: "un",
      kind: "prefix",
      morphemeId: "m1",
      senses: [],
    },
    {
      form: "kind",
      kind: "root",
      morphemeId: null,
      senses: [wordSense("Gentle.", 0)],
    },
  ],
  stated: true,
};

const SYNTHESIS = {
  alternatives: ["Cruelty.", "Spite."],
  commentary: "Un reverses kind.",
  partOfSpeech: "noun",
  primary: "The state of not being kind.",
};

describe(SelectReadingsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SelectReadingsService);

    expect(instance).toBeInstanceOf(SelectReadingsService);
  });

  describe("groupDictionary", () => {
    it("groups senses by part of speech and etymology in the order given", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);

      expect(
        instance.groupDictionary([
          wordSense("a", 0),
          wordSense("b", 1),
          wordSense("c", 0, "noun"),
          wordSense("d", 0, "adj", 1),
          wordSense("e", 2),
        ]),
      ).toStrictEqual([
        {
          etymologyNumber: 0,
          partOfSpeech: "adj",
          senses: [
            { examples: [], gloss: "a", position: 0 },
            { examples: [], gloss: "b", position: 1 },
            { examples: [], gloss: "e", position: 2 },
          ],
        },
        {
          etymologyNumber: 0,
          partOfSpeech: "noun",
          senses: [{ examples: [], gloss: "c", position: 0 }],
        },
        {
          etymologyNumber: 1,
          partOfSpeech: "adj",
          senses: [{ examples: [], gloss: "d", position: 0 }],
        },
      ]);
    });

    it("is empty for no senses", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);

      expect(instance.groupDictionary([])).toStrictEqual([]);
    });
  });

  describe("toReadings", () => {
    it("numbers readings from 1 and leaves the verdict empty when none was sought", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);

      expect(instance.toReadings([SEQUENCE, SEQUENCE])).toMatchObject([
        {
          affixUsage: 2,
          failure: null,
          sequence: 1,
          stated: true,
          synthesis: null,
        },
        { failure: null, sequence: 2, synthesis: null },
      ]);
    });
  });

  describe("verdictsOf", () => {
    it("places each synthesis and failure at its 0-based index and flags a reading left out", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);
      const base: SynthesizedDefinitions = {
        failed: [{ reason: "bad", sequence: 2 }],
        model: "m",
        outcome: "synthesized",
        requests: 1,
        synthesized: [{ ...SYNTHESIS, sequence: 0 }],
        version: "v",
        word: "w",
      };

      expect(instance.verdictsOf(base, 3)).toStrictEqual([
        { failure: null, synthesis: SYNTHESIS },
        {
          failure: "The synthesizer returned nothing for the reading",
          synthesis: null,
        },
        { failure: "bad", synthesis: null },
      ]);
    });

    it("ignores an index outside the readings given", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);
      const stray: SynthesizedDefinitions = {
        failed: [{ reason: "bad", sequence: 5 }],
        model: "m",
        outcome: "synthesized",
        requests: 1,
        synthesized: [{ ...SYNTHESIS, sequence: -1 }],
        version: "v",
        word: "w",
      };

      expect(instance.verdictsOf(stray, 1)).toStrictEqual([
        {
          failure: "The synthesizer returned nothing for the reading",
          synthesis: null,
        },
      ]);
    });
  });

  describe("isWholeWord and selectReadings", () => {
    it("identifies a single-root reading and drops it when forced", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService);
      const whole: MorphemeSequence = {
        affixUsage: 0,
        morphemes: [{ form: "a", kind: "root", morphemeId: null, senses: [] }],
        stated: false,
      };

      expect(instance.isWholeWord(whole)).toBe(true);
      expect(instance.isWholeWord(SEQUENCE)).toBe(false);
      expect(
        instance.isWholeWord({
          affixUsage: 0,
          morphemes: [
            { form: "a", kind: "prefix", morphemeId: null, senses: [] },
          ],
          stated: false,
        }),
      ).toBe(false);
      expect(
        instance.selectReadings(
          {
            attested: true,
            attestedSenses: [],
            language: "en",
            sequences: [whole, SEQUENCE],
            sequencesFound: 2,
            truncated: false,
            word: "unkind",
          },
          false,
          { limit: 5, offset: 0 },
        ),
      ).toStrictEqual({
        found: 1,
        note: SEMANT_NOTES.dropped,
        sequences: [SEQUENCE],
      });
    });
  });
});
