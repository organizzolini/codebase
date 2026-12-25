import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ConditionOperator, queryInputSchema } from "@codebase/interface";
import {
  adjectiveDegreeValues,
  adverbDegreeValues,
  adverbFunctionTypeValues,
  inflectionDeclensionValues,
  nounGenders,
  partOfSpeechEnumValues,
  prepositionCases,
  verbConjugationValues,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DICTIONARY_ATTRIBUTES } from "./catalog.constants";
import { CatalogService } from "./catalog.service";

/** The strips each attribute is offered on. */
const EXPECTED_STRIPS = {
  adverbType: ["adverb-type", "filter group"],
  conjugation: ["conjugation", "filter group"],
  declension: ["declension", "filter group"],
  degree: ["degree", "filter group"],
  etymology: ["etymology", "select"],
  firstLetter: ["first-letter", "filter group"],
  forms: ["forms", "filter"],
  frequency: ["frequency", "filter group select sort"],
  gender: ["gender", "filter group"],
  inflectedForms: ["inflected-forms", "select"],
  inflection: ["inflection", "select"],
  lemma: ["lemma", "filter"],
  partOfSpeech: ["part-of-speech", "filter group"],
  prepositionCase: ["preposition-case", "filter group"],
  principalParts: ["principal-parts", "select"],
  pronunciation: ["pronunciation", "select"],
  text: ["text", "filter"],
  translation: ["translation", "filter"],
  translations: ["translations", "select"],
};

describe(CatalogService, () => {
  const service = new CatalogService(new ConfigService({}));

  /** The option slugs of one attribute. */
  const optionsOf = (slug: string): string[] =>
    service
      .catalog()
      .attributes.find((attribute) => attribute.slug === slug)
      ?.options.map((option) => option.slug) ?? [];

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogService, {
      providers: [{ provide: ConfigService, useValue: new ConfigService({}) }],
    });

    expect(instance).toBeInstanceOf(CatalogService);
  });

  it("offers each attribute once, on its strips", () => {
    const { attributes } = service.catalog();

    expect(
      attributes.map(({ slug, strips }) => [slug, strips.join(" ")]).toSorted(),
    ).toStrictEqual(Object.values(EXPECTED_STRIPS).toSorted());
  });

  it.each([
    ["part-of-speech", partOfSpeechEnumValues],
    ["declension", inflectionDeclensionValues],
    ["conjugation", verbConjugationValues],
    ["gender", nounGenders],
    ["degree", [...adjectiveDegreeValues, ...adverbDegreeValues]],
    ["adverb-type", adverbFunctionTypeValues],
    ["preposition-case", prepositionCases],
  ])("lists every value of %s once, and no empty one", (slug, values) => {
    const options = DICTIONARY_ATTRIBUTES.find(
      (attribute) => attribute.slug === slug,
    )?.options;

    expect(options?.map((option) => option.value).toSorted()).toStrictEqual(
      [...new Set<string>(values)].filter((value) => value !== "").toSorted(),
    );
  });

  it("gives every attribute, option and root a slug of its own", () => {
    const { attributes } = service.catalog();
    const slugs = [
      "word",
      "inflections",
      "usage",
      "texts",
      ...attributes.flatMap(({ options, slug }) => [
        slug,
        ...options.map((option) => option.slug),
      ]),
    ];

    expect(
      slugs.filter((slug, index) => slugs.indexOf(slug) !== index),
    ).toStrictEqual([]);
    expect(slugs).not.toContain("other");
  });

  it("lists declensions in the order a learner counts them", () => {
    expect(optionsOf("declension")).toStrictEqual([
      "first-declension",
      "second-declension",
      "third-declension",
      "fourth-declension",
      "fifth-declension",
      "first-and-second-declension",
    ]);
  });

  it("lists every letter", () => {
    const options = optionsOf("first-letter");

    expect(options).toHaveLength(26);
    expect(options.slice(0, 3)).toStrictEqual(["a", "b", "c"]);
    expect(options.at(-1)).toBe("z");
  });

  it("lists the frequency bands from the most frequent", () => {
    expect(optionsOf("frequency")).toStrictEqual([
      "top-100",
      "101-to-1000",
      "1001-to-5000",
      "5001-to-10000",
      "rarer",
    ]);
  });

  it("names every option a query can filter and group by", () => {
    const discrete = service
      .catalog()
      .attributes.filter(({ isDiscrete }) => isDiscrete);

    expect(discrete).toHaveLength(9);

    const schema = queryInputSchema();

    for (const { options, slug } of discrete) {
      const filters = options.map((option) => `${slug}/${option.slug}`);

      expect(new Set(filters).size).toBe(filters.length);
      expect(() =>
        schema.parse({
          grouping: { filters, levels: [slug] },
          pagination: { page: 1, size: 1 },
        }),
      ).not.toThrow();
    }
  });

  it("offers each attribute the operators of its kind", () => {
    const operators = Object.fromEntries(
      service
        .catalog()
        .attributes.map((attribute) => [attribute.slug, attribute.operators]),
    );

    for (const slug of ["lemma", "forms", "translation", "text"]) {
      expect(operators[slug]).toStrictEqual([
        ConditionOperator.MATCHES,
        ConditionOperator.IS,
        ConditionOperator.STARTS_WITH,
        ConditionOperator.CONTAINS,
        ConditionOperator.SIMILAR_TO,
      ]);
    }

    expect(operators["frequency"]).toStrictEqual([
      ConditionOperator.IS,
      ConditionOperator.ANY,
    ]);
    expect(operators["etymology"]).toStrictEqual([]);
  });

  it("sorts alphabetically by default, with the query limits", () => {
    const { limits, sorts } = service.catalog();

    expect(sorts.map((sort) => sort.slug)).toStrictEqual([
      "alphabetical",
      "frequency",
      "relevance",
      "count",
    ]);
    expect(limits).toStrictEqual({
      filterNodes: 64,
      groupingFilters: 64,
      groupingLevels: 8,
      selectingAttributes: 128,
      sortingLevels: 8,
    });
  });

  it.each([
    [{}, false],
    [{ OPENROUTER_API_KEY: "key" }, false],
    [{ OPENROUTER_EMBEDDING_MODEL: "model" }, false],
    [{ OPENROUTER_API_KEY: "key", OPENROUTER_EMBEDDING_MODEL: "model" }, true],
  ])("offers means on translation alone, given %o: %s", (values, offered) => {
    const configured = new CatalogService(new ConfigService(values));
    const withMeans = configured
      .catalog()
      .attributes.filter(({ operators }) =>
        operators.includes(ConditionOperator.MEANS),
      )
      .map(({ slug }) => slug);

    expect(withMeans).toStrictEqual(offered ? ["translation"] : []);
  });
});
