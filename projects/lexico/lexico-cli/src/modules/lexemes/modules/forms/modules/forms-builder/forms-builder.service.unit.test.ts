import { beforeAll, describe, expect, it } from "vitest";

import { Lexeme, type PartOfSpeech } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FormsTransientWordsService } from "../forms-transient-words/forms-transient-words.service";

import { FormsBuilderService } from "./forms-builder.service";

describe(FormsBuilderService, () => {
  let service: FormsBuilderService;
  let transientWordsService: FormsTransientWordsService;

  /** Each form built from a table: its kind, attributes and words. */
  function build(
    partOfSpeech: PartOfSpeech,
    rawForms: unknown,
  ): [string, Record<string, unknown>, string[]][] {
    const lexeme = new Lexeme();
    return service
      .buildFormsForPartOfSpeech(partOfSpeech, rawForms, lexeme)
      .map((form) => {
        expect(form.lexeme).toBe(lexeme);

        const attributes = Object.entries(form).filter(
          ([name, value]) => name !== "lexeme" && value !== undefined,
        );
        return [
          form.constructor.name,
          Object.fromEntries(attributes),
          transientWordsService.getTransientWords(form),
        ];
      });
  }

  beforeAll(async () => {
    const built = await buildTestingModule(FormsBuilderService, {
      providers: [FormsTransientWordsService],
    });
    service = built.instance;
    transientWordsService = built.module.get(FormsTransientWordsService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FormsBuilderService, {
      providers: [FormsTransientWordsService],
    });

    expect(instance).toBeInstanceOf(FormsBuilderService);
  });

  it("builds an adverb's one form", () => {
    expect(build("adverb", { forms: ["bene"] })).toStrictEqual([
      ["AdverbForm", {}, ["bene"]],
    ]);
  });

  it.each(["determiner", "noun", "pronoun", "properNoun"] as const)(
    "builds a %s's forms by case and number",
    (partOfSpeech) => {
      expect(
        build(partOfSpeech, {
          nominative: { plural: ["rosae"], singular: ["rosa"] },
        }),
      ).toStrictEqual([
        ["NominalForm", { case: "nominative", number: "plural" }, ["rosae"]],
        ["NominalForm", { case: "nominative", number: "singular" }, ["rosa"]],
      ]);
    },
  );

  it.each([
    "adjective",
    "determiner",
    "numeral",
    "participle",
    "pronoun",
    "suffix",
  ] as const)("builds a gendered %s's forms by gender too", (partOfSpeech) => {
    expect(
      build(partOfSpeech, {
        feminine: { dative: { singular: ["huic"] } },
        masculine: { nominative: { singular: ["hic"] } },
        nominative: { singular: ["hic"] },
      }),
    ).toStrictEqual([
      [
        "AdjectivalForm",
        { case: "dative", gender: "feminine", number: "singular" },
        ["huic"],
      ],
      [
        "AdjectivalForm",
        { case: "nominative", gender: "masculine", number: "singular" },
        ["hic"],
      ],
    ]);
  });

  it("builds every kind of verb form", () => {
    expect(
      build("verb", {
        indicative: {
          active: { present: { singular: { first: ["solutus"] } } },
        },
        nonFinite: {
          perfect: {
            infinitive: { active: ["solvisse"], passive: ["solutum esse"] },
            participle: { passive: ["solutus"] },
          },
          present: { infinitive: { active: ["solvere"] } },
        },
        verbalNoun: {
          gerund: { accusative: ["solvendum"] },
          supine: { ablative: ["solutu"] },
        },
      }),
    ).toStrictEqual([
      [
        "FiniteVerbForm",
        {
          mood: "indicative",
          number: "singular",
          person: "first",
          tense: "present",
          voice: "active",
        },
        ["solutus"],
      ],
      ["InfinitiveForm", { tense: "perfect", voice: "active" }, ["solvisse"]],
      [
        "InfinitiveForm",
        { tense: "perfect", voice: "passive" },
        ["solutum esse"],
      ],
      ["InfinitiveForm", { tense: "present", voice: "active" }, ["solvere"]],
      ["GerundForm", { case: "accusative" }, ["solvendum"]],
      ["SupineForm", { case: "ablative" }, ["solutu"]],
    ]);
  });

  it.each<[string, PartOfSpeech, unknown]>([
    ["no table", "noun", null],
    ["a part of speech without forms", "preposition", { forms: ["ad"] }],
    ["an unknown part of speech", "x" as PartOfSpeech, { forms: ["ad"] }],
    ["a table that is text", "verb", "amo"],
    ["adverb words that are text", "adverb", { forms: "bene" }],
    ["an unknown case", "noun", { other: { singular: ["rosa"] } }],
    ["an unknown number", "noun", { nominative: { other: ["rosa"] } }],
    ["a case that is text", "noun", { nominative: "rosa" }],
    ["a cell that is text", "noun", { nominative: { singular: "rosa" } }],
    ["a cell of numbers", "noun", { nominative: { singular: [1] } }],
    ["an empty cell", "noun", { nominative: { singular: [] } }],
    [
      "an unknown gender",
      "adjective",
      { other: { nominative: { singular: ["bonus"] } } },
    ],
    [
      "an unknown mood",
      "verb",
      { other: { active: { present: { singular: { first: ["amo"] } } } } },
    ],
    [
      "an unknown voice",
      "verb",
      { indicative: { other: { present: { singular: { first: ["amo"] } } } } },
    ],
    [
      "an unknown tense",
      "verb",
      { indicative: { active: { other: { singular: { first: ["amo"] } } } } },
    ],
    [
      "an unknown person",
      "verb",
      { indicative: { active: { present: { singular: { other: ["amo"] } } } } },
    ],
    [
      "a finite tense among infinitives",
      "verb",
      {
        nonFinite: { futurePerfect: { infinitive: { passive: ["solutus"] } } },
      },
    ],
    [
      "a case no gerund has",
      "verb",
      { verbalNoun: { gerund: { nominative: ["amandum"] } } },
    ],
    [
      "a case no supine has",
      "verb",
      { verbalNoun: { supine: { genitive: ["amatu"] } } },
    ],
  ])("builds nothing from %s", (_reason, partOfSpeech, rawForms) => {
    expect(build(partOfSpeech, rawForms)).toStrictEqual([]);
  });
});
