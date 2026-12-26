import { beforeAll, describe, expect, expectTypeOf, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EscapeMarkdownService } from "../../../render-dictionary/modules/escape-markdown/escape-markdown.service";
import {
  SEMANT_NOTES,
  SEMANT_READING_KEYS,
  SEMANT_RESULT_KEYS,
  SEMANT_SYNTHESIS_KEYS,
} from "../../semant.constants";

import { SelectReadingsService } from "./select-readings.service";

import type { SemantReading, SemantResult } from "../../semant.types";
import type {
  MorphemeSequence,
  WordSense,
} from "../morphemize-word/morphemize-word.types";
import type {
  Synthesis,
  SynthesizedDefinitions,
} from "../synthesize-definitions/synthesize-definitions.types";

const PROVIDERS = [EscapeMarkdownService];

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

const readings = new SelectReadingsService(new EscapeMarkdownService());

const RENDERED_SEQUENCE: MorphemeSequence = {
  affixUsage: 2,
  morphemes: [
    {
      form: "un",
      kind: "prefix",
      morphemeId: "m1",
      senses: [
        {
          definition: "not",
          members: 3,
          position: 0,
          senseId: "a1",
          source: "induced",
        },
        {
          definition: null,
          members: 1,
          position: 1,
          senseId: "a2",
          source: "induced",
        },
      ],
    },
    {
      form: "kind",
      kind: "root",
      morphemeId: null,
      senses: [
        wordSense("Gentle.", 0),
        wordSense("Sort.", 1, "noun"),
        wordSense("Third.", 2),
        wordSense("Fourth.", 3),
        wordSense("Fifth.", 4),
        wordSense("Sixth.", 5),
      ],
    },
    { form: "ness", kind: "suffix", morphemeId: "m3", senses: [] },
  ],
  stated: true,
};

/** A synthesis result over the one sequence. */
const SYNTHESIZED: SemantResult = {
  attested: false,
  dictionary: null,
  includeDictionary: true,
  language: "en",
  model: "vendor/model:free",
  note: null,
  quotaExhausted: false,
  readings: readings.toReadings(
    [RENDERED_SEQUENCE],
    [{ failure: null, synthesis: SYNTHESIS }],
  ),
  requests: 1,
  sequencesFound: 2,
  source: "synthesis",
  truncated: true,
  version: "openrouter-v1",
  word: "unkindness",
};

describe(SelectReadingsService, () => {
  let service: SelectReadingsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SelectReadingsService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SelectReadingsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SelectReadingsService);
  });

  describe("groupDictionary", () => {
    it("groups senses by part of speech and etymology in the order given", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });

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
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });

      expect(instance.groupDictionary([])).toStrictEqual([]);
    });
  });

  describe("toReadings", () => {
    it("numbers readings from 1 and leaves the verdict empty when none was sought", async () => {
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });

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
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });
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
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });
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
      const { instance } = await buildTestingModule(SelectReadingsService, {
        providers: PROVIDERS,
      });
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

  describe("renderSemant", () => {
    describe("the JSON key lists", () => {
      it("name every key of a result, a reading and an inference", () => {
        expectTypeOf<keyof SemantResult>().toEqualTypeOf<
          (typeof SEMANT_RESULT_KEYS)[number]
        >();
        expectTypeOf<keyof SemantReading>().toEqualTypeOf<
          (typeof SEMANT_READING_KEYS)[number]
        >();
        expectTypeOf<keyof Synthesis>().toEqualTypeOf<
          (typeof SEMANT_SYNTHESIS_KEYS)[number]
        >();

        expect(SEMANT_RESULT_KEYS).toHaveLength(14);
      });
    });

    describe("as JSON", () => {
      it("is pretty printed with the keys in a fixed order and no ANSI codes", () => {
        const text = service.renderSemant(SYNTHESIZED, "json");
        const parsed = JSON.parse(text) as Record<string, unknown>;

        expect(Object.keys(parsed)).toStrictEqual([...SEMANT_RESULT_KEYS]);
        expect(text).toContain('\n  "word": "unkindness",');
        expect(text).not.toContain("\u001B");
        expect(parsed["readings"]).toStrictEqual([
          {
            affixUsage: 2,
            failure: null,
            morphemes: RENDERED_SEQUENCE.morphemes,
            sequence: 1,
            stated: true,
            synthesis: SYNTHESIS,
          },
        ]);
        expect(
          Object.keys(
            (parsed["readings"] as Record<string, unknown>[])[0] ?? {},
          ),
        ).toStrictEqual([...SEMANT_READING_KEYS]);
        expect(
          Object.keys(
            (parsed["readings"] as { synthesis: object }[])[0]?.synthesis ?? {},
          ),
        ).toStrictEqual([...SEMANT_SYNTHESIS_KEYS]);
      });

      it("is the same text for the same result", () => {
        expect(service.renderSemant(SYNTHESIZED, "json")).toBe(
          service.renderSemant(SYNTHESIZED, "json"),
        );
      });
    });

    describe("as Markdown", () => {
      let text: ReturnType<SelectReadingsService["renderSemant"]>;
      beforeAll(() => {
        text = service.renderSemant(SYNTHESIZED, "markdown");
      });

      it("states the source, attestation, readings and model", () => {
        expect(text).toContain("# unkindness");
        expect(text).toContain("- Source: inferred from the morphemes");
        expect(text).toContain("- In the dictionary: no");
        expect(text).toContain(
          "- Readings explored: 1 of 2 found, the limit left some out",
        );
        expect(text).toContain(
          "- Model: vendor/model:free (openrouter-v1), 1 request",
        );
      });

      it("names the model alone when no version is known", () => {
        expect(
          service.renderSemant({ ...SYNTHESIZED, version: null }, "markdown"),
        ).toContain("- Model: vendor/model:free, 1 request");
      });

      it("lists each morpheme with its senses, capped, and says what is unknown", () => {
        expect(text).toContain("## Reading 1: un + kind + ness");
        expect(text).toContain("Stated by an etymology of the word.");
        expect(text).toContain("- **un** (prefix)\n  - not (3 attested uses)");
        expect(text).toContain("  - no definition induced (1 attested uses)");
        expect(text).toContain("- **kind** (root)\n  - (adj) Gentle.");
        expect(text).toContain("  - (noun) Sort.");
        expect(text).toContain("  - and 2 more senses");
        expect(text).not.toContain("Fifth.");
        expect(text).toContain("- **ness** (suffix)\n  - no sense known");
      });

      it("gives the inferred definition, alternatives and commentary", () => {
        expect(text).toContain("### Inferred definition");
        expect(text).toContain("- Part of speech: noun");
        expect(text).toContain("- Definition: The state of not being kind.");
        expect(text).toContain("- Alternatives: Cruelty.; Spite.");
        expect(text).toContain("- Commentary: Un reverses kind.");
      });

      it("leaves out alternatives when there are none", () => {
        const bare = service.renderSemant(
          {
            ...SYNTHESIZED,
            readings: readings.toReadings(
              [RENDERED_SEQUENCE],
              [
                {
                  failure: null,
                  synthesis: { ...SYNTHESIS, alternatives: [] },
                },
              ],
            ),
          },
          "markdown",
        );

        expect(bare).not.toContain("Alternatives");
      });

      it("says plainly that a reading's synthesis failed", () => {
        const failed = service.renderSemant(
          {
            ...SYNTHESIZED,
            readings: readings.toReadings(
              [RENDERED_SEQUENCE],
              [{ failure: "The reply gave nothing", synthesis: null }],
            ),
          },
          "markdown",
        );

        expect(failed).toContain(
          "Nothing was inferred for this reading: The reply gave nothing.",
        );
        expect(failed).not.toContain("### Inferred definition");
      });

      it("does not double the full stop of a failure that ends with one", () => {
        const failed = service.renderSemant(
          {
            ...SYNTHESIZED,
            readings: readings.toReadings(
              [RENDERED_SEQUENCE],
              [{ failure: "The reading did not fit.", synthesis: null }],
            ),
          },
          "markdown",
        );

        expect(failed).toContain("did not fit.");
        expect(failed).not.toContain("did not fit..");
      });

      it("shows the note, and not the generic none message, when one is given", () => {
        const noted = service.renderSemant(
          {
            ...SYNTHESIZED,
            attested: true,
            note: SEMANT_NOTES.none,
            readings: [],
            source: "none",
          },
          "markdown",
        );

        expect(noted).toContain(`- Note: ${SEMANT_NOTES.none}`);
        expect(noted).not.toContain("No reading of the word as morphemes");
      });

      it("escapes hostile text from the lexicon and the model", () => {
        const hostile = service.renderSemant(
          {
            ...SYNTHESIZED,
            readings: readings.toReadings(
              [
                {
                  ...RENDERED_SEQUENCE,
                  morphemes: [
                    {
                      form: "un",
                      kind: "prefix",
                      morphemeId: "m",
                      senses: [
                        wordSense("# Heading <b>x</b>\n- [a](http://x)", 0),
                      ],
                    },
                  ],
                },
              ],
              [
                {
                  failure: null,
                  synthesis: {
                    alternatives: ["> quote | cell"],
                    commentary: "`code` *bold*",
                    partOfSpeech: "noun",
                    primary: "# Title",
                  },
                },
              ],
            ),
          },
          "markdown",
        );

        expect(hostile).toContain(
          String.raw`  - (adj) \# Heading \<b\>x\</b\> - \[a\](http:\//x)`,
        );
        expect(hostile).toContain(String.raw`- Definition: \# Title`);
        expect(hostile).toContain(String.raw`- Alternatives: \> quote \| cell`);
        expect(hostile).toContain(String.raw`- Commentary: \`code\` \*bold\*`);
        expect(hostile).not.toContain("\n# Heading");
      });

      it("lists the dictionary's entries and a reading whose inference was not sought", () => {
        const answered = service.renderSemant(
          {
            ...SYNTHESIZED,
            attested: true,
            dictionary: readings.groupDictionary([
              wordSense("Gentle.", 0),
              wordSense("Sort.", 1, "noun", 1),
            ]),
            model: null,
            readings: readings.toReadings([RENDERED_SEQUENCE]),
            requests: 0,
            source: "dictionary",
            truncated: false,
            version: null,
          },
          "markdown",
        );

        expect(answered).toContain("- Source: dictionary definitions");
        expect(answered).toContain("- In the dictionary: yes");
        expect(answered).toContain("- Readings explored: 1 of 2 found\n");
        expect(answered).not.toContain("- Model:");
        expect(answered).toContain(
          "## Dictionary\n\n### adj (etymology 0)\n\n1. Gentle.",
        );
        expect(answered).toContain("### noun (etymology 1)\n\n1. Sort.");
        expect(answered).not.toContain("Nothing was inferred");
        expect(answered).not.toContain("### Inferred definition");
      });

      it("says a word with no reading cannot be morphemized", () => {
        const none = service.renderSemant(
          {
            ...SYNTHESIZED,
            model: null,
            readings: [],
            requests: 0,
            sequencesFound: 0,
            source: "none",
            truncated: false,
            version: null,
            word: "zzz",
          },
          "markdown",
        );

        expect(none).toContain(
          "- Source: none, the word cannot be morphemized",
        );
        expect(none).toContain("No reading of the word as morphemes");
        expect(none).not.toContain("The word is in the dictionary");
        expect(
          service.renderSemant(
            {
              ...SYNTHESIZED,
              attested: true,
              model: null,
              readings: [],
              source: "none",
              version: null,
            },
            "markdown",
          ),
        ).toContain(
          "The word is in the dictionary; ask for its dictionary definitions.",
        );
      });
    });
  });
});
