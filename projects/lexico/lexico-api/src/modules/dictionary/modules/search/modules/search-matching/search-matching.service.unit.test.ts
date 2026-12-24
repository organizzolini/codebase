/* cspell:words FULLTEXT */

/* cspell:words puella puellam puellamque aquave videsne vides neque atque denique amavisti amavisse amandi amatum */

import { beforeAll, describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  GerundForm,
  InfinitiveForm,
  Lexeme,
  NominalForm,
  ParticipleForm,
  SupineForm,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLexemesMapper } from "../../../../../../../testing/mappers";
import { LexemesService } from "../../../../../lexemes/lexemes.service";
import { LexemeType } from "../../../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";
import {
  LexemeSearchResult,
  SearchMatchSource,
} from "../search-results/search-results.entities";

import { SearchMatchingService } from "./search-matching.service";

describe(SearchMatchingService, () => {
  let service: SearchMatchingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SearchMatchingService, {
      providers: [
        GraphqlServerService,
        { provide: LexemesService, useValue: createLexemesMapper() },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SearchMatchingService, {
      providers: [
        GraphqlServerService,
        { provide: LexemesService, useValue: createLexemesMapper() },
      ],
    });

    expect(instance).toBeInstanceOf(SearchMatchingService);
  });

  describe("decomposeEnclitic", () => {
    it("decomposes words ending in -que, -ve, -ne", () => {
      expect.hasAssertions();

      expect(service.decomposeEnclitic("puellamque")).toStrictEqual({
        enclitic: "que",
        host: "puellam",
      });
      expect(service.decomposeEnclitic("aquave")).toStrictEqual({
        enclitic: "ve",
        host: "aqua",
      });
      expect(service.decomposeEnclitic("videsne")).toStrictEqual({
        enclitic: "ne",
        host: "vides",
      });
    });

    it("does not strip false positive hosts like neque, atque, denique", () => {
      expect.hasAssertions();

      expect(service.decomposeEnclitic("neque")).toStrictEqual({
        enclitic: null,
        host: "neque",
      });
      expect(service.decomposeEnclitic("atque")).toStrictEqual({
        enclitic: null,
        host: "atque",
      });
      expect(service.decomposeEnclitic("denique")).toStrictEqual({
        enclitic: null,
        host: "denique",
      });
    });

    it("returns unmodified word when no enclitic matches", () => {
      expect.hasAssertions();

      expect(service.decomposeEnclitic("amare")).toStrictEqual({
        enclitic: null,
        host: "amare",
      });
    });
  });

  describe("formatFormIdentifier", () => {
    it("formats FiniteVerbForm", () => {
      expect.hasAssertions();

      const form = new FiniteVerbForm();
      form.person = "first";
      form.number = "singular";
      form.tense = "present";
      form.voice = "active";
      form.mood = "indicative";

      expect(service.formatFormIdentifier(form)).toBe(
        "first person singular present active indicative",
      );
    });

    it("formats 2nd and 3rd person correctly", () => {
      expect.hasAssertions();

      const form2 = new FiniteVerbForm();
      form2.person = "second";
      form2.number = "plural";
      form2.tense = "imperfect";
      form2.voice = "passive";
      form2.mood = "subjunctive";

      expect(service.formatFormIdentifier(form2)).toBe(
        "second person plural imperfect passive subjunctive",
      );

      const form3 = new FiniteVerbForm();
      form3.person = "third";
      form3.number = "singular";
      form3.tense = "future";
      form3.voice = "active";
      form3.mood = "imperative";

      expect(service.formatFormIdentifier(form3)).toBe(
        "third person singular future active imperative",
      );
    });

    it("formats NominalForm and AdjectivalForm", () => {
      expect.hasAssertions();

      const nominal = new NominalForm();
      nominal.case = "nominative";
      nominal.number = "singular";

      expect(service.formatFormIdentifier(nominal)).toBe("nominative singular");

      const adjectival = new AdjectivalForm();
      adjectival.case = "accusative";
      adjectival.number = "plural";
      adjectival.gender = "feminine";

      expect(service.formatFormIdentifier(adjectival)).toBe(
        "accusative plural feminine",
      );
    });

    it("formats ParticipleForm", () => {
      expect.hasAssertions();

      const participle = new ParticipleForm();
      participle.tense = "perfect";
      participle.voice = "passive";

      expect(service.formatFormIdentifier(participle)).toBe(
        "perfect passive participle",
      );
    });

    it("formats InfinitiveForm, GerundForm, SupineForm, and AdverbForm", () => {
      expect.hasAssertions();

      const infinitive = new InfinitiveForm();
      infinitive.tense = "present";
      infinitive.voice = "active";

      expect(service.formatFormIdentifier(infinitive)).toBe(
        "present active infinitive",
      );

      const gerund = new GerundForm();
      gerund.case = "genitive";

      expect(service.formatFormIdentifier(gerund)).toBe("genitive gerund");

      const supine = new SupineForm();
      supine.case = "accusative";

      expect(service.formatFormIdentifier(supine)).toBe("accusative supine");

      const adverb = new AdverbForm();
      adverb.degree = "positive";

      expect(service.formatFormIdentifier(adverb)).toBe("positive adverb");
    });

    it("returns null for non-matching form instances", () => {
      expect.hasAssertions();

      expect(
        service.formatFormIdentifier({} as unknown as NominalForm),
      ).toBeNull();
    });

    it("formats finite verb form", () => {
      expect.hasAssertions();

      const form = new FiniteVerbForm();
      form.person = "first";
      form.number = "singular";
      form.tense = "present";
      form.voice = "active";
      form.mood = "indicative";

      expect(service.formatFormIdentifier(form)).toBe(
        "first person singular present active indicative",
      );
    });

    it("formats nominal form", () => {
      expect.hasAssertions();

      const form = new NominalForm();
      form.case = "nominative";
      form.number = "singular";

      expect(service.formatFormIdentifier(form)).toBe("nominative singular");
    });

    it("formats adjectival form", () => {
      expect.hasAssertions();

      const form = new AdjectivalForm();
      form.case = "accusative";
      form.number = "plural";
      form.gender = "feminine";

      expect(service.formatFormIdentifier(form)).toBe(
        "accusative plural feminine",
      );
    });

    it("formats participle form", () => {
      expect.hasAssertions();

      const form = new ParticipleForm();
      form.tense = "perfect";
      form.voice = "passive";

      expect(service.formatFormIdentifier(form)).toBe(
        "perfect passive participle",
      );
    });

    it("formats infinitive form", () => {
      expect.hasAssertions();

      const form = new InfinitiveForm();
      form.tense = "present";
      form.voice = "active";

      expect(service.formatFormIdentifier(form)).toBe(
        "present active infinitive",
      );
    });

    it("formats gerund form", () => {
      expect.hasAssertions();

      const form = new GerundForm();
      form.case = "genitive";

      expect(service.formatFormIdentifier(form)).toBe("genitive gerund");
    });

    it("formats supine form", () => {
      expect.hasAssertions();

      const form = new SupineForm();
      form.case = "accusative";

      expect(service.formatFormIdentifier(form)).toBe("accusative supine");
    });

    it("formats adverb form", () => {
      expect.hasAssertions();

      const form = new AdverbForm();
      form.degree = "comparative";

      expect(service.formatFormIdentifier(form)).toBe("comparative adverb");
    });
  });

  describe("toLatinMatchSource", () => {
    it("names the tier each Latin score comes from", () => {
      expect(
        [1, 0.9, 0.8, 0.7].map((score) => service.toLatinMatchSource(score)),
      ).toStrictEqual([
        SearchMatchSource.LEMMA_EXACT,
        SearchMatchSource.WORD_EXACT,
        SearchMatchSource.ENCLITIC,
        SearchMatchSource.PREFIX,
      ]);
    });

    it("reads each fuzzy score as a fuzzy match", () => {
      expect(
        [0.3, 0.2].map((score) => service.toLatinMatchSource(score)),
      ).toStrictEqual([SearchMatchSource.FUZZY, SearchMatchSource.FUZZY]);
    });

    it("reads a score no tier gives as a fuzzy match", () => {
      expect(service.toLatinMatchSource(0.55)).toBe(SearchMatchSource.FUZZY);
    });
  });

  describe("toEnglishMatchSource", () => {
    it("names the tier each English score comes from", () => {
      expect(
        [1, 0.8, 0.6].map((score) => service.toEnglishMatchSource(score)),
      ).toStrictEqual([
        SearchMatchSource.TRANSLATION_EXACT,
        SearchMatchSource.TRANSLATION_PREFIX,
        SearchMatchSource.TRANSLATION_FULLTEXT,
      ]);
    });
  });

  describe("fuzzyScoreToDistance", () => {
    it("reads the edit distance a fuzzy score was given for", () => {
      expect(
        [0.3, 0.2].map((score) => service.fuzzyScoreToDistance(score)),
      ).toStrictEqual([1, 2]);
    });
  });

  describe("maximumFuzzyDistance", () => {
    it("allows no edits to a short term, one to a medium one, and two to a long one", () => {
      expect(
        ["am", "amo", "amoro", "amabilis"].map((term) =>
          service.maximumFuzzyDistance(term),
        ),
      ).toStrictEqual([0, 1, 1, 2]);
    });
  });

  describe("toRankedScore", () => {
    it("reads a negated numeric sort key back as the score", () => {
      expect(
        ["-1", "-0.9", -0.6].map((key) => service.toRankedScore(key)),
      ).toStrictEqual([1, 0.9, 0.6]);
    });
  });

  describe("toLexemeSearchResult", () => {
    it("maps a search match and the lexeme it matched to the result type", () => {
      expect.hasAssertions();

      const lexeme = Object.assign(new Lexeme(), {
        id: "lex-1",
        lemma: "puella",
      });
      const result = service.toLexemeSearchResult({
        distance: 1,
        enclitic: "que",
        identifiers: ["accusative singular"],
        lexeme,
        score: 3,
        source: SearchMatchSource.WORD_EXACT,
      });

      expect(result).toBeInstanceOf(LexemeSearchResult);
      expect(result).toMatchObject({
        distance: 1,
        enclitic: "que",
        identifiers: ["accusative singular"],
        score: 3,
        source: SearchMatchSource.WORD_EXACT,
      });
      expect(result.lexeme).toBeInstanceOf(LexemeType);
      expect(result.lexeme).toMatchObject({ id: "lex-1", lemma: "puella" });
    });
  });
});
