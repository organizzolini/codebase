import { Inject, Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";

import {
  adjectiveDeclensionValues,
  adjectiveDegreeValues,
  AdjectiveInflection,
  AdverbInflection,
  type Inflection,
  type Lexeme,
  nounDeclensionValues,
  nounGenders,
  NounInflection,
  type PartOfSpeech,
  partOfSpeechEnumValues,
  prepositionCases,
  PrepositionInflection,
  type PrincipalPart,
  UninflectedInflection,
  verbConjugationValues,
  VerbInflection,
} from "@codebase/lexico-db";

import { PartOfSpeechFormsService } from "./part-of-speech-forms.service";
import {
  adjectiveDeclensionRegex,
  adjectiveDegreeRegex,
  firstPrincipalPartNames,
  genderRegex,
  nounDeclensionRegex,
  prepositionCaseRegex,
  verbConjugationRegex,
} from "./part-of-speech.constants";

import type { AnyNode } from "domhandler";

/**
 * Resolves the part of speech from a Wiktionary HTML element, dispatches
 * inflection and forms parsing for all supported parts of speech, and provides
 * shared form-table parsing utilities.
 */
@Injectable()
export class PartOfSpeechService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(PartOfSpeechFormsService)
    private readonly partOfSpeechFormsService: PartOfSpeechFormsService,
  ) {}

  // 🔐 Private Fields

  private static readonly FORMS_GROUP: Record<
    PartOfSpeech,
    "adverb" | "generic" | "verb"
  > = {
    abbreviation: "generic",
    adjective: "generic",
    adverb: "adverb",
    circumfix: "generic",
    conjunction: "generic",
    determiner: "generic",
    idiom: "generic",
    inflection: "generic",
    interfix: "generic",
    interjection: "generic",
    noun: "generic",
    numeral: "generic",
    participle: "generic",
    particle: "generic",
    phrase: "generic",
    prefix: "generic",
    preposition: "generic",
    pronoun: "generic",
    properNoun: "generic",
    proverb: "generic",
    suffix: "generic",
    verb: "verb",
  };
  private static readonly INFLECTION_GROUP: Record<
    PartOfSpeech,
    | "adjective"
    | "adverb"
    | "noun"
    | "preposition"
    | "pronoun"
    | "uninflected"
    | "verb"
  > = {
    abbreviation: "uninflected",
    adjective: "adjective",
    adverb: "adverb",
    circumfix: "uninflected",
    conjunction: "uninflected",
    determiner: "pronoun",
    idiom: "uninflected",
    inflection: "uninflected",
    interfix: "uninflected",
    interjection: "uninflected",
    noun: "noun",
    numeral: "adjective",
    participle: "adjective",
    particle: "uninflected",
    phrase: "uninflected",
    prefix: "uninflected",
    preposition: "preposition",
    pronoun: "pronoun",
    properNoun: "noun",
    proverb: "uninflected",
    suffix: "adjective",
    verb: "verb",
  };
  private static readonly partOfSpeechValueSet: ReadonlySet<string> = new Set(
    partOfSpeechEnumValues,
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Narrows text values to supported part-of-speech labels. */
  private static isPartOfSpeech(value: string): value is PartOfSpeech {
    return PartOfSpeechService.partOfSpeechValueSet.has(value);
  }

  /** Returns the value a pattern finds in some text. */
  private static matchValue<ValueType extends string>(
    values: readonly ValueType[],
    pattern: RegExp,
    text: string,
  ): undefined | ValueType {
    const matched = pattern.exec(text)?.[0];
    return values.find((value) => value === matched);
  }

  /** Builds adjective inflection for part-of-speech parsing. */
  private buildAdjectiveInflection(declension: string): AdjectiveInflection {
    const inflection = new AdjectiveInflection();
    inflection.declension =
      PartOfSpeechService.matchValue(
        adjectiveDeclensionValues,
        adjectiveDeclensionRegex,
        declension,
      ) ?? "";
    inflection.degree =
      PartOfSpeechService.matchValue(
        adjectiveDegreeValues,
        adjectiveDegreeRegex,
        declension,
      ) ?? "positive";
    return inflection;
  }

  /** Builds noun inflection for part-of-speech parsing. */
  private buildNounInflection(
    declension: string,
    gender: string,
  ): NounInflection {
    const inflection = new NounInflection();
    inflection.declension =
      PartOfSpeechService.matchValue(
        nounDeclensionValues,
        nounDeclensionRegex,
        declension,
      ) ?? "";
    inflection.gender =
      PartOfSpeechService.matchValue(nounGenders, genderRegex, gender) ?? "";
    return inflection;
  }

  /** Gets text or empty used by part-of-speech parsing. */
  private getTextOrEmpty(part: PrincipalPart | undefined): string[] {
    return part?.text ?? [];
  }

  /** Ingests adjective inflection in the part-of-speech parsing pipeline. */
  private ingestAdjectiveInflection(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
  ): Inflection {
    const declension = this.readDeclension(
      $,
      elt,
      /(adjective)|(participle)|(numeral)/gi,
    );
    return declension
      ? this.buildAdjectiveInflection(declension)
      : new UninflectedInflection();
  }

  /** Ingests adverb forms in the part-of-speech parsing pipeline. */
  private ingestAdverbForms(principalParts: PrincipalPart[]): unknown {
    const forms: Record<string, string[]> = {
      positive: this.getTextOrEmpty(principalParts[0]),
    };
    if (principalParts.length >= 2) {
      forms["comparative"] = this.getTextOrEmpty(principalParts[1]);
    }
    if (principalParts.length >= 3) {
      forms["superlative"] = this.getTextOrEmpty(principalParts[2]);
    }
    return forms;
  }

  /** Ingests adverb inflection in the part-of-speech parsing pipeline. */
  private ingestAdverbInflection(principalParts: PrincipalPart[]): Inflection {
    const adverbInflection = new AdverbInflection();
    adverbInflection.adverbType =
      principalParts.length > 1 ? "descriptive" : "conjunctional";
    adverbInflection.degree = "positive";
    return adverbInflection;
  }

  /** Ingests noun inflection in the part-of-speech parsing pipeline. */
  private ingestNounInflection(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
  ): Inflection {
    const declension = this.readDeclension($, elt, /noun/gi);
    if (declension === undefined) {
      return new UninflectedInflection();
    }

    let gender = $(elt).children("span.gender").text();
    gender = gender
      .replace(/^m|m$/, "masculine")
      .replace(/^f|f$/, "feminine")
      .replace(/^n|n$/, "neuter")
      .replace("sg", "singular")
      .replace("pl", "plural");

    if (declension.length === 0 && gender.length === 0) {
      return new UninflectedInflection();
    }

    return this.buildNounInflection(declension, gender);
  }

  /** Ingests preposition inflection in the part-of-speech parsing pipeline. */
  private ingestPrepositionInflection(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
  ): Inflection {
    const text = $(elt).text();
    const other = text.split("(+ ")[1]?.split(")")[0];

    const inflection = new PrepositionInflection();
    if (!other) {
      inflection.case = "accusative";
      return inflection;
    }

    inflection.case =
      PartOfSpeechService.matchValue(
        prepositionCases,
        prepositionCaseRegex,
        other,
      ) ?? "";
    inflection.other = other;
    return inflection;
  }

  /** Ingests pronoun inflection in the part-of-speech parsing pipeline. */
  private ingestPronounInflection(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
  ): Inflection {
    if (!$(elt).text().includes(";")) {
      return new UninflectedInflection();
    }

    const declension = ($(elt).text().split("; ")[1] ?? "")
      .replace("pronoun", "")
      .replace("-", "")
      .replace("declension", "")
      .replaceAll(/\s+/g, " ")
      .trim();

    if (declension.length === 0) {
      return new UninflectedInflection();
    }

    return this.buildAdjectiveInflection(
      adjectiveDeclensionRegex.exec(declension)?.[0] ?? "",
    );
  }

  /** Ingests verb inflection in the part-of-speech parsing pipeline. */
  private ingestVerbInflection(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
  ): Inflection {
    if (!$(elt).text().includes(";")) {
      return new UninflectedInflection();
    }

    let conjugation = $(elt).text().trim().split("; ")[1] ?? "";
    conjugation = conjugation
      .replaceAll(/(conjugation)|[\d[\]]/gi, "")
      .replace(" ,", ",")
      .replaceAll(/\s+/g, " ")
      .trim();

    const inflection = new VerbInflection();
    inflection.conjugation = /third.*io-variant/.test(conjugation)
      ? "third-io"
      : (PartOfSpeechService.matchValue(
          verbConjugationValues,
          verbConjugationRegex,
          conjugation,
        ) ?? "");
    inflection.other = conjugation;
    return inflection;
  }

  /** Reads the text under an entry's declension heading, without some words. */
  private readDeclension(
    $: cheerio.CheerioAPI,
    elt: AnyNode,
    dropped: RegExp,
  ): string | undefined {
    const section = this.partOfSpeechFormsService
      .findEntryElements($, elt)
      .filter("div.mw-heading")
      .filter((_: number, element: AnyNode) =>
        /declension/i.test($(element).text()),
      )
      .first()
      .next();

    if (section.length === 0) {
      return undefined;
    }

    return section
      .text()
      .replaceAll(/(-declension)|(declension)|[.\d[\]]/gi, "")
      .replaceAll(dropped, "")
      .replaceAll(/\s+/g, " ")
      .toLowerCase()
      .trim();
  }

  // 🌎 Public Methods

  /**
   * Returns the first principal part name for the given part of speech,
   * or undefined if the POS is not supported.
   */
  getFirstPrincipalPartName(pos: PartOfSpeech): string | undefined {
    return firstPrincipalPartNames[pos];
  }

  /**
   * Resolves the part-of-speech label from the nearest preceding heading.
   */
  getPartOfSpeech($: cheerio.CheerioAPI, elt: AnyNode): PartOfSpeech {
    const text = $(elt)
      .prevAll("div.mw-heading")
      .first()
      .find("h3, h4")
      .text()
      .toLowerCase()
      .replaceAll(/(\[edit])|\d+/g, "")
      .trim()
      .replace("proper noun", "properNoun");
    return PartOfSpeechService.isPartOfSpeech(text) ? text : "phrase";
  }

  /**
   * Dispatches to the appropriate inflection parser for the given POS.
   */
  ingestInflection(args: {
    $: cheerio.CheerioAPI;
    elt: AnyNode;
    pos: PartOfSpeech;
    principalParts: PrincipalPart[];
  }): Inflection {
    const { $, elt, pos, principalParts } = args;
    const handlers = {
      adjective: () => this.ingestAdjectiveInflection($, elt),
      adverb: () => this.ingestAdverbInflection(principalParts),
      noun: () => this.ingestNounInflection($, elt),
      preposition: () => this.ingestPrepositionInflection($, elt),
      pronoun: () => this.ingestPronounInflection($, elt),
      uninflected: () => new UninflectedInflection(),
      verb: () => this.ingestVerbInflection($, elt),
    };
    return handlers[PartOfSpeechService.INFLECTION_GROUP[pos]]();
  }

  /**
   * Parses forms for the given lexeme. Dispatches to POS-specific form parsers
   * for verbs and adverbs; falls back to the generic form-table parser.
   */
  parseForms(args: {
    $: cheerio.CheerioAPI;
    elt: AnyNode;
    lexeme: Lexeme;
    pos: PartOfSpeech;
    principalParts: PrincipalPart[];
  }): unknown {
    const { $, elt, lexeme, pos, principalParts } = args;
    const handlers = {
      adverb: () => this.ingestAdverbForms(principalParts),
      generic: () =>
        this.partOfSpeechFormsService.parseGenericForms({ $, elt, lexeme }),
      verb: () => this.partOfSpeechFormsService.parseVerbForms({ $, elt }),
    };
    return handlers[PartOfSpeechService.FORMS_GROUP[pos]]();
  }
}
