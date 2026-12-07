import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useWordCard } from "./use-word-card";

import type { WordCandidate } from "../../../components/reader/word-card/word-card.types";
const {
  chooseCandidate,
  describeStatus,
  highlightProperties,
  listReadings,
  summarizeLookup,
} = renderHook(() => useWordCard()).result.current;

const SAME: WordCandidate = {
  definition: "to be",
  description: "third person singular present",
  lemma: "sum",
  lexemeId: "lexeme-sum",
  partOfSpeech: "verb",
  translations: ["to be", "to exist"],
};

describe(useWordCard, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useWordCard());

    expect(result.current).toStrictEqual({
      chooseCandidate: expect.any(Function) as unknown,
      describeStatus: expect.any(Function) as unknown,
      highlightProperties: expect.any(Function) as unknown,
      listReadings: expect.any(Function) as unknown,
      summarizeLookup: expect.any(Function) as unknown,
    });
  });

  describe(listReadings, () => {
    it("gives every reading a distinct key, even when two share a lexeme and description", () => {
      const readings = listReadings([
        SAME,
        { ...SAME, definition: "to exist" },
      ]);
      const keys = readings.map((reading) => reading.key);

      expect(new Set(keys).size).toBe(2);
    });

    it("keeps each reading's position among the candidates", () => {
      const readings = listReadings([
        SAME,
        { ...SAME, definition: "to exist" },
      ]);

      expect(readings.map((reading) => reading.position)).toStrictEqual([0, 1]);
    });
  });

  describe(summarizeLookup, () => {
    it("names the lexeme of the one reading in view", () => {
      expect(summarizeLookup([SAME], false, null)).toStrictEqual({
        definition: "to be",
        form: "third person singular present",
        lexemeId: "lexeme-sum",
      });
    });

    it("names no lexeme while the reader has not chosen among readings", () => {
      expect(summarizeLookup([SAME, SAME], false, null).lexemeId).toBeNull();
    });

    it("names no lexeme when the word is not in the dictionary or the lookup failed", () => {
      expect(summarizeLookup([], false, null).lexemeId).toBeNull();
      expect(summarizeLookup(null, true, null).lexemeId).toBeNull();
    });
  });

  describe(chooseCandidate, () => {
    it("shows the only reading, or the one the reader chose", () => {
      expect(chooseCandidate([SAME], null)).toBe(SAME);
      expect(
        chooseCandidate([SAME, { ...SAME, lemma: "esse" }], 1)?.lemma,
      ).toBe("esse");
    });

    it("shows none while the reader has not chosen among readings", () => {
      expect(chooseCandidate([SAME, SAME], null)).toBeUndefined();
      expect(chooseCandidate(null, null)).toBeUndefined();
    });
  });

  describe(describeStatus, () => {
    it("says the lookup failed, is under way, or found nothing", () => {
      expect(describeStatus(null, true)?.isError).toBe(true);
      expect(describeStatus(null, false)?.text).toBe("Looking up the word…");
      expect(describeStatus([], false)?.text).toBe(
        "This word is not in the dictionary.",
      );
    });

    it("says nothing when there are readings to show", () => {
      expect(describeStatus([SAME], false)).toBeNull();
    });
  });

  describe(highlightProperties, () => {
    it("lights up a highlighted word only", () => {
      expect(highlightProperties(true)).toStrictEqual({
        className: "rounded-sm bg-accent",
        "data-highlighted": "true",
      });
      expect(highlightProperties(false)).toStrictEqual({});
    });
  });
});
