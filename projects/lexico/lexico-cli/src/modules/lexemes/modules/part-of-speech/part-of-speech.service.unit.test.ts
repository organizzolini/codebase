import { Test } from "@nestjs/testing";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  AdjectiveInflection,
  AdverbInflection,
  Lexeme,
  NounInflection,
  type PartOfSpeech,
  partOfSpeechEnumValues,
  PrepositionInflection,
  PrincipalPart,
  UninflectedInflection,
  VerbInflection,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { loadCheerioElement } from "../../../../../testing/mocks";

import { PartOfSpeechFormsService } from "./part-of-speech-forms.service";
import { PartOfSpeechModule } from "./part-of-speech.module";
import { PartOfSpeechService } from "./part-of-speech.service";

/** An entry whose headword line holds some HTML. */
const entry = (html: string): string => `<p id="entry">${html}</p>`;

/** An entry with text under its declension heading. */
const declined = (text: string, html = ""): string =>
  `${entry(html)}<div class="mw-heading">Declension</div><div>${text}</div>`;

/** One principal part for each word. */
const principalPartsOf = (words: string[]): PrincipalPart[] =>
  words.map((word) => Object.assign(new PrincipalPart(), { text: [word] }));

describe(PartOfSpeechService, () => {
  let service: PartOfSpeechService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PartOfSpeechService, {
      providers: [PartOfSpeechFormsService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PartOfSpeechService, {
      providers: [PartOfSpeechFormsService],
    });

    expect(instance).toBeInstanceOf(PartOfSpeechService);
  });

  it("resolves through its module", async () => {
    const module = await Test.createTestingModule({
      imports: [PartOfSpeechModule],
    }).compile();

    await expect(module.resolve(PartOfSpeechService)).resolves.toBeInstanceOf(
      PartOfSpeechService,
    );
  });

  it.each([
    ["Noun[edit]", "noun"],
    ["Proper noun[edit]", "properNoun"],
    ["Unsupported heading", "phrase"],
  ])("reads the heading %s as %s", (heading, partOfSpeech) => {
    const { $, element } = loadCheerioElement(
      `<div class="mw-heading"><h3>${heading}</h3></div>${entry("word")}`,
      "#entry",
    );

    expect(service.getPartOfSpeech($, element)).toBe(partOfSpeech);
  });

  describe("ingestInflection", () => {
    const ingest = (
      pos: PartOfSpeech,
      html: string,
      words: string[] = [],
    ): unknown => {
      const { $, element } = loadCheerioElement(html, "#entry");
      return service.ingestInflection({
        $,
        elt: element,
        pos,
        principalParts: principalPartsOf(words),
      });
    };

    it.each<[PartOfSpeech, string, string, string]>([
      [
        "adjective",
        declined("third declension adjective"),
        "third",
        "positive",
      ],
      ["adjective", declined("unknown grade adjective"), "", "positive"],
      [
        "adjective",
        declined("third declension comparative adjective"),
        "third",
        "comparative",
      ],
      ["numeral", declined("Third-declension numeral"), "third", "positive"],
      ["participle", declined("third participle"), "third", "positive"],
      ["suffix", declined("third declension"), "third", "positive"],
      [
        "pronoun",
        entry("entry; third declension pronoun"),
        "third",
        "positive",
      ],
      ["pronoun", entry("entry; unknown pronoun"), "", "positive"],
      ["determiner", entry("entry; third declension"), "third", "positive"],
    ])(
      "reads the %s %s as a %j adjective of %s degree",
      (pos, html, declension, degree) => {
        const inflection = ingest(pos, html);

        expect(inflection).toBeInstanceOf(AdjectiveInflection);
        expect(inflection).toMatchObject({ declension, degree });
      },
    );

    it.each<[string, string[]]>([
      ["conjunctional", ["quickly"]],
      ["descriptive", ["quickly", "quicker"]],
    ])("reads a %s adverb from its principal parts", (adverbType, words) => {
      const inflection = ingest("adverb", entry("quickly"), words);

      expect(inflection).toBeInstanceOf(AdverbInflection);
      expect(inflection).toMatchObject({ adverbType, degree: "positive" });
    });

    it.each<[PartOfSpeech, string, string, string, string]>([
      ["noun", "second declension noun", "m", "second", "masculine"],
      ["noun", "first declension noun", "", "first", ""],
      ["noun", "unknown declension noun", "f", "", "feminine"],
      ["noun", "third declension noun", "x", "third", ""],
      ["properNoun", "noun declension", "n", "", "neuter"],
    ])(
      "reads the %s of the %s with gender %j",
      (pos, text, letter, declension, gender) => {
        const inflection = ingest(
          pos,
          declined(text, letter && `<span class="gender">${letter}</span>`),
        );

        expect(inflection).toBeInstanceOf(NounInflection);
        expect(inflection).toMatchObject({ declension, gender });
      },
    );

    it.each([
      ["preposition", { case: "accusative" }],
      ["(+ ablative)", { case: "ablative", other: "ablative" }],
      ["(+ dative)", { case: "", other: "dative" }],
      ["(+ unknowncase)", { case: "", other: "unknowncase" }],
    ])("reads the case of the preposition %s", (html, expected) => {
      const inflection = ingest("preposition", entry(html));

      expect(inflection).toBeInstanceOf(PrepositionInflection);
      expect(inflection).toMatchObject(expected);
    });

    it.each([
      ["; third conjugation io-variant", "third-io", "third io-variant"],
      ["; unknown mood pattern", "", "unknown mood pattern"],
      ["; first conjugation", "first", "first"],
      ["; fourth conjugation", "fourth", "fourth"],
      [";first conjugation", "", ""],
    ])("reads the verb of %j", (html, conjugation, other) => {
      const inflection = ingest("verb", entry(`entry${html}`));

      expect(inflection).toBeInstanceOf(VerbInflection);
      expect(inflection).toMatchObject({ conjugation, other });
    });

    const nextEntry = `${entry("entry")}<div class="mw-heading"><h3>Noun</h3></div><p><strong class="Latn headword">amor</strong></p><div class="mw-heading"><h4>Declension</h4></div><p>Third-declension noun.</p>`;

    it.each<[PartOfSpeech, string, string]>([
      ["adjective", "no declension heading", entry("bonus")],
      ["adjective", "an empty declension", declined("adjective declension")],
      ["adjective", "only the next entry's declension", nextEntry],
      ["noun", "no heading", entry('<span class="gender">m</span>')],
      ["noun", "neither declension nor gender", declined("noun declension")],
      ["noun", "only the next entry's declension", nextEntry],
      ["pronoun", "no semicolon", entry("pronoun entry")],
      ["pronoun", "an empty declension", entry("entry; pronoun")],
      ["pronoun", "no space", entry("entry;third declension pronoun")],
      ["verb", "no semicolon", entry("amo")],
    ])("leaves the %s with %s uninflected", (pos, _kind, html) => {
      expect(ingest(pos, html)).toBeInstanceOf(UninflectedInflection);
    });

    it.each([
      "abbreviation",
      "circumfix",
      "conjunction",
      "idiom",
      "inflection",
      "interfix",
      "interjection",
      "particle",
      "phrase",
      "prefix",
      "proverb",
    ] as const)("leaves every %s uninflected", (pos) => {
      const html = declined("third declension", "entry; third declension");

      expect(ingest(pos, html)).toBeInstanceOf(UninflectedInflection);
    });
  });

  it.each(partOfSpeechEnumValues)(
    "names the first principal part of the %s",
    (partOfSpeech) => {
      expect(service.getFirstPrincipalPartName(partOfSpeech)).toBeDefined();
    },
  );

  describe("parseForms", () => {
    const parse = (pos: PartOfSpeech, words: string[] = []): unknown => {
      const { $, element } = loadCheerioElement(entry("word"), "#entry");
      return service.parseForms({
        $,
        elt: element,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: pos }),
        pos,
        principalParts: principalPartsOf(words),
      });
    };

    it.each([
      [
        ["quickly", "quicker", "quickest"],
        {
          comparative: ["quicker"],
          positive: ["quickly"],
          superlative: ["quickest"],
        },
      ],
      [["quickly"], { positive: ["quickly"] }],
      [[], { positive: [] }],
    ])("compares the adverb of the principal parts %j", (words, expected) => {
      expect(parse("adverb", words)).toStrictEqual(expected);
    });

    it.each(partOfSpeechEnumValues.filter((pos) => pos !== "adverb"))(
      "reads the form table of the %s",
      (pos) => {
        vi.spyOn(
          PartOfSpeechFormsService.prototype,
          "parseGenericForms",
        ).mockReturnValue({ generic: ["word"] });
        vi.spyOn(
          PartOfSpeechFormsService.prototype,
          "parseVerbForms",
        ).mockReturnValue({ verb: ["amō"] });

        expect(parse(pos)).toStrictEqual(
          pos === "verb" ? { verb: ["amō"] } : { generic: ["word"] },
        );
      },
    );
  });
});
