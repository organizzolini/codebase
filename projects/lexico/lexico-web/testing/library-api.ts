// cspell:ignore Metamorphoses
import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { expandFacets } from "@codebase/presentation";

import {
  AttributeValueType,
  ConditionOperator,
  LibraryAttributesDocument,
  LibraryFacetDocument,
  LibraryTextsDocument,
} from "../src/graphql/generated/operations";

import { lexicoApi, toReads } from "./lexico-api";

import type {
  ApiLibraryAttributes,
  LibraryText,
  LibraryTextRow,
} from "../src/components/library-page/library-page.types";
import type {
  LibraryFacetQuery,
  LibraryFacetQueryVariables,
  LibraryTextsQueryVariables,
} from "../src/graphql/generated/operations";
import type { PathRead } from "./lexico-api";

/** A root, attribute or value as the API lists it. */
type Attribute = ApiLibraryAttributes["attributes"][number];

/** A heading as the API lists it. */
type Heading =
  LibraryFacetQuery["libraryFacetByPath"][number]["headings"][number];

/** What an attribute with values is. */
const CATEGORY: Partial<Attribute> = {
  isGroupable: true,
  operators: [ConditionOperator.Is, ConditionOperator.Any],
  valueType: AttributeValueType.Category,
};

/** What a number, or two years, is. */
const NUMBER: Partial<Attribute> = {
  isSortable: true,
  operators: [ConditionOperator.Between, ConditionOperator.Any],
  valueType: AttributeValueType.Number,
};

/** An attribute under a root, that filters and selects: text unless its facts say otherwise. */
function attribute(
  parent: string,
  slug: string,
  name: string,
  facts: Partial<Attribute> = {},
): Attribute {
  return listed(slug, name, {
    isFilterable: true,
    isSelectable: true,
    operators: [ConditionOperator.Contains, ConditionOperator.Is],
    parents: [{ order: 1, slug: parent }],
    valueType: AttributeValueType.Text,
    ...facts,
  });
}

/** A row that may be picked for nothing, unless its facts say otherwise. */
function listed(
  slug: string,
  name: string,
  facts: Partial<Attribute> = {},
): Attribute {
  return {
    isDisabled: false,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: false,
    isGroupingDefault: false,
    isMultivalued: false,
    isSelectable: false,
    isSelectingDefault: false,
    isSortable: false,
    isSortingDefault: false,
    name,
    note: "",
    operators: [],
    parents: [],
    properties: null,
    slug,
    valueType: null,
    ...facts,
  };
}

/** One value of an attribute. */
function value(parent: string, slug: string, name: string): Attribute {
  return listed(slug, name, {
    isFilterable: true,
    parents: [{ order: 1, slug: parent }],
  });
}

/** What the fixture's authors list as theirs. */
const AUTHOR_PROPERTIES = ["author-full-name", "era", "author-years"];

/** The attributes the fixture serves. */
export const LIBRARY_ATTRIBUTES: ApiLibraryAttributes = {
  attributes: [
    listed("about-authors", "Author"),
    listed("about-texts", "Text"),
    listed("about-inscriptions", "Inscription"),
    attribute("about-authors", "author", "Author", {
      ...CATEGORY,
      isGroupingDefault: true,
      isSortable: true,
      properties: AUTHOR_PROPERTIES,
    }),
    attribute("about-authors", "author-full-name", "Author full name", {
      isSelectingDefault: true,
      isSortable: true,
    }),
    attribute("about-authors", "era", "Era", {
      ...CATEGORY,
      isSelectingDefault: true,
      isSortable: true,
    }),
    attribute("about-authors", "author-years", "Author years", {
      ...NUMBER,
      isSelectingDefault: true,
    }),
    attribute("about-texts", "work", "Work", {
      ...CATEGORY,
      isGroupingDefault: true,
      properties: ["author", ...AUTHOR_PROPERTIES],
    }),
    attribute("about-texts", "title", "Title", {
      isSelectable: false,
      isSortable: true,
      isSortingDefault: true,
    }),
    attribute("about-texts", "about-any-field", "Any field", {
      isSelectable: false,
      operators: [ConditionOperator.Contains],
    }),
    attribute("about-texts", "word-count", "Word count", NUMBER),
    attribute("about-inscriptions", "province", "Province", CATEGORY),
    value("author", "ovid", "Ovid"),
    value("author", "cicero", "Cicero"),
    value("era", "classical", "Classical"),
    value("work", "ovid-metamorphoses", "Metamorphoses"),
    value("province", "roma", "Roma"),
    value("province", "latium-et-campania", "Latium et Campania"),
  ],
  limits: {
    filterNodes: 256,
    groupingFacets: 8,
    selectingAttributes: 128,
    sortingFacets: 8,
  },
  metrics: [
    { name: "Texts", note: "", slug: "texts" },
    { name: "Works", note: "", slug: "works" },
  ],
};

/** The headings of each facet, by its attribute. */
const HEADINGS: Readonly<Record<string, readonly Heading[]>> = {
  author: [
    toHeading("author/cicero", "Cicero", [
      { slug: "author-full-name", values: ["Marcus Tullius Cicero"] },
      { slug: "era", values: ["classical"] },
      { slug: "author-years", values: ["-106", "-43"] },
    ]),
    toHeading("author/ovid", "Ovid", [
      { slug: "author-full-name", values: [] },
      { slug: "era", values: [] },
      { slug: "author-years", values: [] },
    ]),
  ],
  era: [toHeading("era/classical", "Classical")],
  province: [
    toHeading("province/roma", "Roma"),
    toHeading("province/other", "Other"),
  ],
  work: [toHeading("work/ovid-metamorphoses", "Metamorphoses")],
};

/** A mock library API: what it was asked, and its controls. */
export interface LibraryApi {
  facetRequests: PathRead<LibraryFacetQueryVariables>[];
  /** Answers every read with the error. */
  fail: (message: string, code: string) => void;
  /** How often the attributes were read. */
  readonly listings: number;
  /** Answers the reads again. */
  recover: () => void;
  textRequests: PathRead<LibraryTextsQueryVariables>[];
  /** What a page of texts holds. */
  texts: LibraryText[];
  /** How many texts, or headings, there are over every page. */
  total: number | undefined;
  /** The property that no heading has a value of. */
  unknown: string | undefined;
}

/** A text row with a title and, optionally, children. */
export function row(title: string, childCount = 0): LibraryTextRow {
  return {
    childCount,
    matches: [],
    text: {
      collection: null,
      edition: null,
      editors: null,
      findSpot: null,
      id: title,
      inscriptionType: null,
      lineCount: null,
      material: null,
      province: null,
      slug: title.toLowerCase().replaceAll(" ", "-"),
      title,
      type: "text",
      wordCount: null,
    },
  };
}

/** Serves the library's reads. */
export function serveLibraryApi(): LibraryApi {
  let failure: undefined | { code: string; message: string };
  let listings = 0;

  const api: LibraryApi = {
    facetRequests: [],
    fail: (message, code) => {
      failure = { code, message };
    },
    get listings() {
      return listings;
    },
    recover: () => {
      failure = undefined;
    },
    textRequests: [],
    texts: [toText("Liber I")],
    total: undefined,
    unknown: undefined,
  };
  const toError = (): Response =>
    HttpResponse.json({
      errors: [
        { extensions: { code: failure?.code }, message: failure?.message },
      ],
    });

  serveGraphqlApi(
    lexicoApi.query(LibraryAttributesDocument, () => {
      listings += 1;

      return failure
        ? toError()
        : HttpResponse.json({
            data: { libraryAttributes: LIBRARY_ATTRIBUTES },
          });
    }),
    lexicoApi.query(LibraryFacetDocument, ({ variables }) => {
      const reads = toReads(variables);
      api.facetRequests.push(...reads);

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              libraryFacetByPath: reads.map((read) => {
                const headings = toHeadings(read, api.unknown);

                return {
                  headings,
                  pageInfo: { total: api.total ?? headings.length },
                };
              }),
            },
          });
    }),
    lexicoApi.query(LibraryTextsDocument, ({ variables }) => {
      const reads = toReads(variables);
      api.textRequests.push(...reads);
      const { texts } = api;

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              libraryTextsByPath: reads.map(() => ({
                pageInfo: { total: api.total ?? texts.length },
                texts,
              })),
            },
          });
    }),
  );

  return api;
}

/** One text, with no properties and no matches unless overridden. */
export function toText(
  title: string,
  parts: Partial<LibraryText> = {},
): LibraryText {
  return {
    matches: [],
    properties: [],
    slug: `ovid/${title.toLowerCase().replaceAll(" ", "-")}`,
    title,
    ...parts,
  };
}

/** A heading that holds one text. */
function toHeading(
  filter: string,
  name: string,
  properties: Heading["properties"] = null,
): Heading {
  return { count: 1, filter, metrics: [], name, properties };
}

/** The headings a path opens, none with a value of the unknown property. */
function toHeadings(
  { metrics, query }: PathRead<LibraryFacetQueryVariables>,
  unknown: string | undefined,
): Heading[] {
  // As the API, a root in Group is the attributes it groups by.
  const facets = expandFacets(
    LIBRARY_ATTRIBUTES.attributes,
    query.grouping?.facets ?? [],
  );

  return (HEADINGS[facets[query.path?.length ?? 0] ?? ""] ?? []).map(
    (heading) => ({
      ...heading,
      metrics: [metrics ?? []].flat().map((slug) => ({
        slug,
        value: slug === "works" && heading.name === "Cicero" ? 3 : 1,
      })),
      properties:
        heading.properties?.map((property) =>
          property.slug === unknown ? { ...property, values: [] } : property,
        ) ?? null,
    }),
  );
}
