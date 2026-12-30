import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLexemeHeader } from "./use-lexeme-header";

const {
  describeAdverb,
  describeDeclined,
  describeHeading,
  describeInflection,
  describeNoun,
  describePreposition,
  describeVerb,
} = renderHook(() => useLexemeHeader()).result.current;

describe(useLexemeHeader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLexemeHeader());

    expect(result.current).toStrictEqual({
      describeAdverb: expect.any(Function) as unknown,
      describeDeclined: expect.any(Function) as unknown,
      describeHeading: expect.any(Function) as unknown,
      describeInflection: expect.any(Function) as unknown,
      describeNoun: expect.any(Function) as unknown,
      describePreposition: expect.any(Function) as unknown,
      describeVerb: expect.any(Function) as unknown,
    });
  });

  describe("describeHeading", () => {
    it("titles a lexeme by its principal parts over its words", () => {
      expect(
        describeHeading({
          inflection: { declension: "first", gender: "feminine" },
          lemma: "rosa",
          partOfSpeech: "noun",
          principalParts: ["rosa", "rosae"],
        }),
      ).toStrictEqual({
        details: "noun, first declension, feminine",
        title: "rosa, rosae",
      });
    });

    it("titles a lexeme without principal parts by its lemma", () => {
      expect(
        describeHeading({
          inflection: null,
          lemma: "Roma",
          partOfSpeech: "properNoun",
          principalParts: [],
        }),
      ).toStrictEqual({ details: "proper noun", title: "Roma" });
    });
  });

  describe(describeInflection, () => {
    it("describes a verb by its conjugation and notes", () => {
      expect(
        describeInflection("verb", {
          conjugation: "1st",
          other: "1st, deponent",
        }),
      ).toStrictEqual(["1st conjugation", "deponent"]);
    });

    it("describes a noun by its declension and gender", () => {
      expect(
        describeInflection("noun", { declension: "2nd", gender: "masculine" }),
      ).toStrictEqual(["2nd declension", "masculine"]);
    });

    it("describes an adjective by its declension and degree", () => {
      expect(
        describeInflection("adjective", {
          declension: "1st",
          degree: "positive",
        }),
      ).toStrictEqual(["1st declension", "positive"]);
    });

    it("describes an adverb and a preposition", () => {
      expect(
        describeInflection("adverb", {
          adverbType: "manner",
          degree: "comparative",
        }),
      ).toStrictEqual(["manner", "comparative"]);
      expect(
        describeInflection("preposition", { case: "ablative" }),
      ).toStrictEqual(["with ablative"]);
    });

    it("gives the entry's note for any other part of speech", () => {
      expect(
        describeInflection("interjection", { other: "exclamation" }),
      ).toStrictEqual(["exclamation"]);
    });

    it("describes nothing without an inflection", () => {
      expect(describeInflection("verb", null)).toStrictEqual([]);
    });
  });

  describe("describers", () => {
    it("leave a field out when it is empty", () => {
      expect(describeNoun({})).toStrictEqual(["", undefined]);
      expect(describeDeclined({ degree: "superlative" })).toStrictEqual([
        "",
        "superlative",
      ]);
      expect(describeAdverb({})).toStrictEqual([undefined, undefined]);
      expect(describePreposition({})).toStrictEqual([""]);
      expect(describeVerb({})).toStrictEqual([""]);
    });
  });
});
