import { describe, expect, it } from "vitest";

import { parseLexiconLine } from "./ingestion.utilities";

/** One kaikki-shaped English entry, with the fields a test overrides. */
function entryLine(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    lang_code: "en",
    pos: "noun",
    senses: [{ glosses: ["A thing."] }],
    word: "thing",
    ...overrides,
  });
}

describe("lexicon line utilities", () => {
  describe(parseLexiconLine, () => {
    it("maps an entry's spelling, part of speech, etymology and numbering", () => {
      expect(
        parseLexiconLine(
          entryLine({
            etymology_number: "2",
            etymology_text: "From Old English.",
          }),
        ),
      ).toMatchObject({
        kind: "word",
        word: {
          etymology: "From Old English.",
          etymologyNumber: 2,
          language: "en",
          lemma: "thing",
          partOfSpeech: "noun",
        },
      });
    });

    it("numbers an unnumbered entry 0 and stores a blank etymology as null", () => {
      expect(
        parseLexiconLine(entryLine({ etymology_text: "  " })),
      ).toMatchObject({
        kind: "word",
        word: { etymology: null, etymologyNumber: 0 },
      });
    });

    it("accepts a numeric etymology number", () => {
      expect(
        parseLexiconLine(entryLine({ etymology_number: 3 })),
      ).toMatchObject({
        kind: "word",
        word: { etymologyNumber: 3 },
      });
    });

    it("keeps senses with glosses in order, joining nested glosses", () => {
      const result = parseLexiconLine(
        entryLine({
          senses: [
            { examples: [{ text: "Used." }], glosses: ["Parent", "Child."] },
            { raw_tags: ["no-gloss"] },
            {
              examples: [{ ref: "no text" }, { text: "" }],
              glosses: ["Second."],
            },
          ],
        }),
      );

      expect(result).toMatchObject({
        kind: "word",
        word: {
          senses: [
            { examples: ["Used."], gloss: "Parent: Child." },
            { examples: [], gloss: "Second." },
          ],
        },
      });
    });

    it("maps each distinct transcription with its accent, empty when unnamed", () => {
      const result = parseLexiconLine(
        entryLine({
          sounds: [
            { enpr: "thing" },
            { ipa: "/θɪŋ/", tags: ["UK", "US"] },
            { ipa: "/θɪŋ/", tags: ["UK", "US"] },
            { ipa: "/θɪŋ/" },
            { audio: "thing.ogg" },
          ],
        }),
      );

      expect(result).toMatchObject({
        kind: "word",
        word: {
          pronunciations: [
            { accent: "UK, US", ipa: "/θɪŋ/" },
            { accent: "", ipa: "/θɪŋ/" },
          ],
        },
      });
    });

    it("takes the syllable parts of the first hyphenation, null when there is none", () => {
      expect(
        parseLexiconLine(
          entryLine({
            hyphenations: [{ parts: ["wa", "ter", "fall"] }, { parts: ["x"] }],
          }),
        ),
      ).toMatchObject({
        kind: "word",
        word: { hyphenation: ["wa", "ter", "fall"] },
      });
      expect(parseLexiconLine(entryLine({ hyphenations: [] }))).toMatchObject({
        kind: "word",
        word: { hyphenation: null },
      });
      expect(parseLexiconLine(entryLine())).toMatchObject({
        kind: "word",
        word: { hyphenation: null },
      });
    });

    it("tells a blank line, another language, and a malformed line apart", () => {
      expect(parseLexiconLine("   ")).toStrictEqual({ kind: "blank" });
      expect(parseLexiconLine(entryLine({ lang_code: "fr" }))).toStrictEqual({
        kind: "other-language",
      });
      expect(parseLexiconLine("{not json")).toStrictEqual({
        kind: "malformed",
      });
      expect(parseLexiconLine("[1, 2]")).toStrictEqual({ kind: "malformed" });
      expect(parseLexiconLine(entryLine({ word: "" }))).toStrictEqual({
        kind: "malformed",
      });
      expect(parseLexiconLine(entryLine({ senses: "none" }))).toStrictEqual({
        kind: "malformed",
      });
      expect(
        parseLexiconLine(entryLine({ etymology_number: "two" })),
      ).toStrictEqual({ kind: "malformed" });
    });
  });
});
