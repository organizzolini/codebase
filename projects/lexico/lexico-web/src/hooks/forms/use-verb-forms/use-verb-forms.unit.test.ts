import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useVerbForms } from "./use-verb-forms";

import type { VerbFormRow } from "../../../components/forms/verb-forms/verb-forms.types";

const { narrow, nonFiniteSections } = renderHook(() => useVerbForms()).result
  .current;

const ROWS: VerbFormRow[] = [
  {
    kind: "FiniteVerbForm",
    mood: "indicative",
    number: "singular",
    person: "first",
    tense: "present",
    voice: "active",
    word: "amo",
  },
  {
    kind: "FiniteVerbForm",
    mood: "subjunctive",
    number: "singular",
    person: "first",
    tense: "present",
    voice: "active",
    word: "arma",
  },
  {
    kind: "FiniteVerbForm",
    mood: "indicative",
    number: "singular",
    person: "first",
    tense: "present",
    voice: "passive",
    word: "amor",
  },
  {
    kind: "InfinitiveForm",
    tense: "present",
    voice: "active",
    word: "amare",
  },
  { case: "genitive", kind: "GerundForm", word: "arma" },
] as VerbFormRow[];

describe(useVerbForms, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useVerbForms());

    expect(result.current).toStrictEqual({
      narrow: expect.any(Function) as unknown,
      nonFiniteSections: expect.any(Function) as unknown,
    });
  });

  describe(narrow, () => {
    it("offers the voices the rows have, and the non-finite tab", () => {
      expect(
        narrow(ROWS, { mood: "indicative", tense: "present", voice: "active" })
          .voices,
      ).toStrictEqual(["active", "passive", "non-finite"]);
    });

    it("narrows to the chosen voice, mood, and tense", () => {
      const conjugation = narrow(ROWS, {
        mood: "indicative",
        tense: "present",
        voice: "passive",
      });

      expect(conjugation.moods).toStrictEqual(["indicative"]);
      expect(conjugation.tenseRows.map((row) => row.word)).toStrictEqual([
        "amor",
      ]);
    });

    it("falls back to the first option a choice no longer has", () => {
      const conjugation = narrow(ROWS, {
        mood: "imperative",
        tense: "future",
        voice: "active",
      });

      expect(conjugation.mood).toBe("indicative");
      expect(conjugation.tense).toBe("present");
    });
  });

  describe(nonFiniteSections, () => {
    it("tables each kind of form that has rows", () => {
      expect(
        nonFiniteSections(ROWS).map((section) => section.label),
      ).toHaveLength(2);
    });

    it("looks up the words of a row and column", () => {
      const [infinitives] = nonFiniteSections(ROWS);

      expect(infinitives?.lookup("present", "active")).toStrictEqual(["amare"]);
    });

    it("has no section when no form is left", () => {
      expect(nonFiniteSections([])).toStrictEqual([]);
    });
  });
});
