import { describe, expect, it } from "vitest";

import {
  emptyCounts,
  parseTranscription,
  syllableEvents,
  tally,
  toRows,
} from "./learn-phonotactics.utilities";

import type { Syllable } from "./learn-phonotactics.types";

/** A syllable of the given segments. */
function syllable(
  onset: string[],
  nucleus: string[],
  coda: string[],
): Syllable {
  return { coda, nucleus, onset };
}

describe("learn phonotactics utilities", () => {
  describe(parseTranscription, () => {
    it("splits a monosyllable into onset, nucleus and coda", () => {
      expect(parseTranscription("/ˈkæt/")).toStrictEqual([
        syllable(["k"], ["æ"], ["t"]),
      ]);
    });

    it("keeps a diphthong's two vowels in the nucleus and drops the glide mark", () => {
      expect(parseTranscription("/ˈpaʊ̯nd/")).toStrictEqual([
        syllable(["p"], ["a", "ʊ"], ["n", "d"]),
      ]);
    });

    it("attaches a length mark to its vowel", () => {
      expect(parseTranscription("/wɜːd/")).toStrictEqual([
        syllable(["w"], ["ɜː"], ["d"]),
      ]);
    });

    it("splits a word at its stress marks and dots and reads a syllabic consonant as a nucleus", () => {
      expect(parseTranscription("/ˈeɪ.bl̩/")).toStrictEqual([
        syllable([], ["e", "ɪ"], []),
        syllable(["b"], ["l̩"], []),
      ]);
    });

    it("joins an affricate into one segment", () => {
      expect(parseTranscription("/ˈtʃɝtʃ/")).toStrictEqual([
        syllable(["tʃ"], ["ɝ"], ["tʃ"]),
      ]);
    });

    it("writes the plain g as the IPA ɡ", () => {
      expect(parseTranscription("/ˈɡæt/")).toStrictEqual(
        parseTranscription("/ˈgæt/"),
      );
    });

    it.each([
      ["a phonetic transcription", "[kæt]"],
      ["an affix fragment", "/ɛn-/"],
      ["an optional segment", "/ˈɹæv(ɪ)n/"],
      ["two nuclei with no syllable break between them", "/ˈɹæptə/"],
      [
        "a syllabic consonant apart from its vowel",
        "/sɛz.kwɪ.pəˈdɛl.i.ən.ɪsm̩/",
      ],
      ["a syllable with no nucleus", "/ˈkæt.st/"],
      ["only syllable breaks", "/./"],
    ])("rejects %s", (_name, ipa) => {
      expect(parseTranscription(ipa)).toBeUndefined();
    });
  });

  describe(tally, () => {
    it("adds each syllable's positions and adjacent pairs, weighted", () => {
      const counts = emptyCounts();

      tally(counts, [syllable(["k"], ["æ"], ["t"])], 2);
      tally(counts, [syllable(["k"], ["æ"], [])], 1);

      expect(Object.fromEntries(counts.segments.coda)).toStrictEqual({
        "0\tt": 2,
      });
      expect(Object.fromEntries(counts.segments.nucleus)).toStrictEqual({
        "0\tæ": 3,
      });
      expect(Object.fromEntries(counts.segments.onset)).toStrictEqual({
        "0\tk": 3,
      });
      expect(Object.fromEntries(counts.biphones)).toStrictEqual({
        "^\tk": 3,
        "æ\t$": 1,
        "æ\tt": 2,
        "k\tæ": 3,
        "t\t$": 2,
      });
    });
  });

  describe(toRows, () => {
    it("gives each row its share of its position or preceding segment, in a stable order", () => {
      const counts = emptyCounts();

      tally(counts, [syllable(["p"], ["a", "ɪ"], [])], 3);
      tally(counts, [syllable(["k"], ["a", "ɪ"], ["t"])], 1);

      expect(toRows(counts)).toStrictEqual({
        biphones: [
          { following: "k", occurrences: 1, preceding: "^", probability: 0.25 },
          { following: "p", occurrences: 3, preceding: "^", probability: 0.75 },
          { following: "ɪ", occurrences: 4, preceding: "a", probability: 1 },
          { following: "a", occurrences: 1, preceding: "k", probability: 1 },
          { following: "a", occurrences: 3, preceding: "p", probability: 1 },
          { following: "$", occurrences: 1, preceding: "t", probability: 1 },
          { following: "$", occurrences: 3, preceding: "ɪ", probability: 0.75 },
          { following: "t", occurrences: 1, preceding: "ɪ", probability: 0.25 },
        ],
        segments: [
          {
            occurrences: 1,
            probability: 1,
            segment: "t",
            slot: "coda",
            slotIndex: 0,
          },
          {
            occurrences: 4,
            probability: 1,
            segment: "a",
            slot: "nucleus",
            slotIndex: 0,
          },
          {
            occurrences: 4,
            probability: 1,
            segment: "ɪ",
            slot: "nucleus",
            slotIndex: 1,
          },
          {
            occurrences: 1,
            probability: 0.25,
            segment: "k",
            slot: "onset",
            slotIndex: 0,
          },
          {
            occurrences: 3,
            probability: 0.75,
            segment: "p",
            slot: "onset",
            slotIndex: 0,
          },
        ],
      });
    });
  });

  describe(syllableEvents, () => {
    it("lists each segment with its slot and index, and each adjacent pair with edge markers", () => {
      expect.hasAssertions();

      expect(
        syllableEvents(syllable(["s", "t"], ["æ"], ["k", "t"])),
      ).toStrictEqual({
        pairs: [
          ["^", "s"],
          ["s", "t"],
          ["t", "æ"],
          ["æ", "k"],
          ["k", "t"],
          ["t", "$"],
        ],
        // In slot order: coda, nucleus, onset.
        segments: [
          { segment: "k", slot: "coda", slotIndex: 0 },
          { segment: "t", slot: "coda", slotIndex: 1 },
          { segment: "æ", slot: "nucleus", slotIndex: 0 },
          { segment: "s", slot: "onset", slotIndex: 0 },
          { segment: "t", slot: "onset", slotIndex: 1 },
        ],
      });
    });

    it("joins the edge markers directly when onset and coda are empty", () => {
      expect.hasAssertions();

      expect(syllableEvents(syllable([], ["a"], [])).pairs).toStrictEqual([
        ["^", "a"],
        ["a", "$"],
      ]);
    });
  });
});
