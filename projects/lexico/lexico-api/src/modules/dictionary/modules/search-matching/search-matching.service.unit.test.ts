/* cspell:words FULLTEXT */

/* cspell:words puella puellam puellamque aquave videsne vides neque atque denique amavisti amavisse amandi amatum */

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SearchMatchSource } from "./search-matching.entities";
import { SearchMatchingService } from "./search-matching.service";

describe(SearchMatchingService, () => {
  let service: SearchMatchingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SearchMatchingService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SearchMatchingService);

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
});
