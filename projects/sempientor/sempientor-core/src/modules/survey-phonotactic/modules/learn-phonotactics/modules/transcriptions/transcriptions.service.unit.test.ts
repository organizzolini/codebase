import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TranscriptionsService } from "./transcriptions.service";

import type { Syllable } from "../../learn-phonotactics.types";

/** A syllable of the given segments. */
function syllable(
  onset: string[],
  nucleus: string[],
  coda: string[],
): Syllable {
  return { coda, nucleus, onset };
}

describe(TranscriptionsService, () => {
  let service: TranscriptionsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TranscriptionsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TranscriptionsService);

    expect(instance).toBeInstanceOf(TranscriptionsService);
  });

  describe("parseTranscription", () => {
    it("splits a monosyllable into onset, nucleus and coda", () => {
      expect(service.parseTranscription("/ˈkæt/")).toStrictEqual([
        syllable(["k"], ["æ"], ["t"]),
      ]);
    });

    it("keeps a diphthong's two vowels in the nucleus and drops the glide mark", () => {
      expect(service.parseTranscription("/ˈpaʊ̯nd/")).toStrictEqual([
        syllable(["p"], ["a", "ʊ"], ["n", "d"]),
      ]);
    });

    it("attaches a length mark to its vowel", () => {
      expect(service.parseTranscription("/wɜːd/")).toStrictEqual([
        syllable(["w"], ["ɜː"], ["d"]),
      ]);
    });

    it("splits a word at its stress marks and dots and reads a syllabic consonant as a nucleus", () => {
      expect(service.parseTranscription("/ˈeɪ.bl̩/")).toStrictEqual([
        syllable([], ["e", "ɪ"], []),
        syllable(["b"], ["l̩"], []),
      ]);
    });

    it("joins an affricate into one segment", () => {
      expect(service.parseTranscription("/ˈtʃɝtʃ/")).toStrictEqual([
        syllable(["tʃ"], ["ɝ"], ["tʃ"]),
      ]);
    });

    it("writes the plain g as the IPA ɡ", () => {
      expect(service.parseTranscription("/ˈɡæt/")).toStrictEqual(
        service.parseTranscription("/ˈgæt/"),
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
      expect(service.parseTranscription(ipa)).toBeUndefined();
    });
  });

  describe("syllableEvents", () => {
    it("lists each segment with its slot and index, and each adjacent pair with edge markers", () => {
      expect.hasAssertions();

      expect(
        service.syllableEvents(syllable(["s", "t"], ["æ"], ["k", "t"])),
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

      expect(
        service.syllableEvents(syllable([], ["a"], [])).pairs,
      ).toStrictEqual([
        ["^", "a"],
        ["a", "$"],
      ]);
    });
  });
});
