import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import {
  ConditionOperator,
  queryInputSchema,
  QueryRootsService,
  QueryStrip,
} from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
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

import { DictionaryErrorsService } from "../dictionary-errors/dictionary-errors.service";

import { DICTIONARY_ATTRIBUTES } from "./attributes.constants";
import { AttributesService } from "./attributes.service";

/** Each root's attributes, in order. */
const ROOTS = {
  inflections: [
    "declension",
    "conjugation",
    "gender",
    "degree",
    "principal-parts",
    "inflection",
    "inflected-forms",
  ],
  texts: [
    "lemma",
    "translation",
    "forms",
    "text",
    "translations",
    "etymology",
    "pronunciation",
  ],
  usage: ["adverb-type", "preposition-case"],
  word: ["first-letter", "part-of-speech", "frequency"],
};

const CATEGORIES = [
  "first-letter",
  "part-of-speech",
  "frequency",
  "declension",
  "conjugation",
  "gender",
  "degree",
  "adverb-type",
  "preposition-case",
];

const TEXTS = ["lemma", "translation", "forms", "text"];

const SHOWN = [
  "principal-parts",
  "translations",
  "etymology",
  "pronunciation",
  "inflection",
  "inflected-forms",
];

describe(AttributesService, () => {
  let queryRootsService: QueryRootsService;

  beforeAll(async () => {
    ({ instance: queryRootsService } =
      await buildTestingModule(QueryRootsService));
  });

  const service = new AttributesService(
    new ConfigService({}),
    new DictionaryErrorsService(),
  );
  const { attributes } = service.findAll();
  const slugs = attributes.map(({ slug }) => slug);
  const roots = attributes.filter(({ parents }) => parents?.length === 0);
  const fields = attributes.filter(({ valueType }) => valueType !== null);
  const values = attributes.filter(({ parent }) => parent !== null);

  /** One attribute's row. */
  const rowOf = (slug: string): (typeof attributes)[number] | undefined =>
    attributes.find((attribute) => attribute.slug === slug);

  /** The slugs listed under a parent, in its order. */
  const childrenOf = (parent: string): string[] =>
    attributes
      .flatMap(({ parents, slug }) =>
        (parents ?? [])
          .filter((link) => link.slug === parent)
          .map(({ order }) => ({ order, slug })),
      )
      .toSorted((left, right) => left.order - right.order)
      .map(({ slug }) => slug);

  /** The slugs whose row passes. */
  const slugsOf = (
    isKept: (row: (typeof attributes)[number]) => unknown,
  ): string[] =>
    attributes.filter((row) => isKept(row)).map(({ slug }) => slug);

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [
        DictionaryErrorsService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("lists every root, then every attribute, then every value", () => {
    expect(slugs).toStrictEqual(
      [...roots, ...fields, ...values].map(({ slug }) => slug),
    );
    expect(roots.map(({ name, slug }) => [slug, name])).toStrictEqual([
      ["word", "Word"],
      ["inflections", "Inflection"],
      ["usage", "Usage"],
      ["texts", "Text"],
    ]);
    expect(
      fields.map(({ slug }) => slug).filter((slug) => SHOWN.includes(slug)),
    ).toStrictEqual(SHOWN);
  });

  it("gives every row a slug of its own", () => {
    expect(
      slugs.filter((slug, index) => slugs.indexOf(slug) !== index),
    ).toStrictEqual([]);
    expect(slugs).not.toContain("other");
  });

  it("puts every attribute under one root, in its order", () => {
    expect(
      Object.fromEntries(roots.map(({ slug }) => [slug, childrenOf(slug)])),
    ).toStrictEqual(ROOTS);
    expect(fields.filter(({ parents }) => parents?.length !== 1)).toStrictEqual(
      [],
    );
    expect(fields).toHaveLength(Object.values(ROOTS).flat().length);
  });

  it("puts every value under its attribute, which exists", () => {
    for (const { parent, parents, slug } of values) {
      expect(parents?.map((link) => link.slug)).toStrictEqual([parent]);
      expect(CATEGORIES).toContain(parent);
      expect(childrenOf(parent ?? "")).toContain(slug);
    }
    expect(childrenOf("declension")).toStrictEqual([
      "first-declension",
      "second-declension",
      "third-declension",
      "fourth-declension",
      "fifth-declension",
      "first-and-second-declension",
    ]);
    expect(childrenOf("first-letter")).toHaveLength(26);
    expect(childrenOf("frequency")).toStrictEqual([
      "top-100",
      "101-to-1000",
      "1001-to-5000",
      "5001-to-10000",
      "rarer",
    ]);
    expect(rowOf("first-and-second-declension")?.note).toBe(
      "Adjectives such as bonus, bona, bonum",
    );
  });

  it.each([
    ["part-of-speech", partOfSpeechEnumValues],
    ["declension", inflectionDeclensionValues],
    ["conjugation", verbConjugationValues],
    ["gender", nounGenders],
    ["degree", [...adjectiveDegreeValues, ...adverbDegreeValues]],
    ["adverb-type", adverbFunctionTypeValues],
    ["preposition-case", prepositionCases],
  ])("lists every value of %s once, and no empty one", (slug, stored) => {
    const options = DICTIONARY_ATTRIBUTES.find(
      (attribute) => attribute.slug === slug,
    )?.options;

    expect(options?.map((option) => option.value).toSorted()).toStrictEqual(
      [...new Set<string>(stored)].filter((value) => value !== "").toSorted(),
    );
  });

  it("serves no stored value", () => {
    for (const row of attributes) {
      expect(row).not.toHaveProperty("options");
      expect(row).not.toHaveProperty("root");
    }
    expect(rowOf("proper-noun")).not.toHaveProperty("value");
  });

  it("allows nothing on a root", () => {
    for (const root of roots) {
      expect(root).toMatchObject({
        isFilterable: false,
        isGroupable: false,
        isSelectable: false,
        isSortable: false,
        operators: [],
        strips: [],
        valueType: null,
      });
    }
  });

  it("allows what each attribute's kind does", () => {
    for (const slug of CATEGORIES) {
      expect(rowOf(slug)).toMatchObject({
        groupingSteps: [],
        implies: [],
        isDiscrete: true,
        isFilterable: true,
        isGroupable: true,
        isMultivalued: false,
        operators: [ConditionOperator.IS, ConditionOperator.ANY],
        valueType: AttributeValueType.CATEGORY,
      });
    }
    for (const slug of TEXTS) {
      expect(rowOf(slug)).toMatchObject({
        isDiscrete: false,
        isFilterable: true,
        isGroupable: false,
        isSelectable: false,
        operators: [
          ConditionOperator.MATCHES,
          ConditionOperator.IS,
          ConditionOperator.STARTS_WITH,
          ConditionOperator.CONTAINS,
          ConditionOperator.SIMILAR_TO,
        ],
        valueType: AttributeValueType.TEXT,
      });
    }
    for (const slug of SHOWN) {
      expect(rowOf(slug)).toMatchObject({
        isFilterable: false,
        isGroupable: false,
        isSelectable: true,
        isSortable: false,
        operators: [],
        strips: [QueryStrip.SELECT],
        valueType: AttributeValueType.TEXT,
      });
    }
  });

  it("selects and sorts what it says, lemma by default", () => {
    expect(slugsOf(({ isSelectable }) => isSelectable)).toStrictEqual([
      "frequency",
      ...SHOWN,
    ]);
    expect(slugsOf(({ isSortable }) => isSortable)).toStrictEqual([
      "frequency",
      "lemma",
    ]);
    expect(slugsOf(({ isSortingDefault }) => isSortingDefault)).toStrictEqual([
      "lemma",
    ]);
    expect(
      slugsOf(({ isSelectingDefault }) => isSelectingDefault),
    ).toStrictEqual(["principal-parts", "translations", "inflection"]);
  });

  it("says how the search box looks in each text", () => {
    expect(
      Object.fromEntries(
        attributes.flatMap(({ searchOperator, slug }) =>
          searchOperator ? [[slug, searchOperator]] : [],
        ),
      ),
    ).toStrictEqual({
      forms: ConditionOperator.IS,
      lemma: ConditionOperator.STARTS_WITH,
      text: ConditionOperator.SIMILAR_TO,
      translation: ConditionOperator.CONTAINS,
    });
  });

  it("names every option a query can filter and group by", () => {
    const schema = queryInputSchema();

    for (const level of CATEGORIES) {
      const filters = childrenOf(level).map((value) => `${level}/${value}`);

      expect(() =>
        schema.parse({
          grouping: { filters, levels: [level] },
          pagination: { page: 1, size: 1 },
        }),
      ).not.toThrow();
    }
  });

  it("stands each root for its attributes as a grouping level", () => {
    expect(queryRootsService.expandRoots(["usage"], attributes)).toStrictEqual(
      ROOTS.usage,
    );
  });

  it("has no metrics, and the query limits", () => {
    const { limits, metrics } = service.findAll();

    expect(metrics).toStrictEqual([]);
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
    const configured = new AttributesService(
      new ConfigService(values),
      new DictionaryErrorsService(),
    );
    const withMeans = configured
      .findAll()
      .attributes.filter(({ operators }) =>
        operators.includes(ConditionOperator.MEANS),
      )
      .map(({ slug }) => slug);

    expect(withMeans).toStrictEqual(offered ? ["translation"] : []);
  });

  describe("headingOptionsOf", () => {
    it("lists an attribute's options with other last", () => {
      expect(
        service.headingOptionsOf("degree").map(({ slug }) => slug),
      ).toStrictEqual(["positive", "comparative", "superlative", "other"]);
    });

    it("lists none for an attribute without options", () => {
      expect(service.headingOptionsOf("lemma")).toStrictEqual([]);
    });
  });

  describe("refusalOf", () => {
    let missing: ReturnType<DictionaryErrorsService["notFound"]>;
    beforeAll(() => {
      missing = new DictionaryErrorsService().notFound(
        "group or filter",
        "shade",
      );
    });

    it("blames the query for a known slug used wrongly", () => {
      expect(service.refusalOf("gender", "misused", missing)).toMatchObject({
        extensions: { code: "BAD_USER_INPUT" },
        message: "misused",
      });
    });

    it("keeps what is missing for an unknown slug", () => {
      expect(service.refusalOf("shade", "misused", missing)).toBe(missing);
    });
  });
});
