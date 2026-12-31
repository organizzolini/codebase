import { ConditionOperator } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { authorEras } from "@codebase/lexico-db";

import type {
  LibraryAttributeDefinition,
  LibraryValueRow,
  LibraryValueType,
} from "./library-attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type {
  Attribute,
  AttributeMetric,
} from "@codebase/interface/attributes";

// 🔐 Private Constants

/** What every author has one value of. */
const AUTHOR_PROPERTIES = ["author-full-name", "era", "author-years"];

/** How first and last years compare: between is any overlap. */
const YEARS_OPERATORS = [ConditionOperator.BETWEEN, ConditionOperator.ANY];

/** The categories stored on a text as a name beside its slug. */
const TEXT_VALUES_SQL = [
  ["collection", "collection"],
  ["province", "province"],
  ["inscription-type", "inscription_type"],
  ["material", "material"],
]
  .map(
    ([attribute, column]) =>
      `select distinct '${attribute}', ${column}_slug, ${column}, null, lower(${column}) from texts where ${column}_slug is not null`,
  )
  .join("\nunion all\n");

// 🔑 Public Constants

/** What an attribute, root or value does unless its definition says more. */
export const LIBRARY_ROW_DEFAULTS = {
  groupingSteps: [],
  implies: [],
  isDisabled: false,
  isFilterable: false,
  isFilteringRequired: false,
  isGroupable: false,
  isGroupingDefault: false,
  isGroupingRequired: false,
  isMultivalued: false,
  isSelectable: false,
  isSelectingDefault: false,
  isSortable: false,
  isSortingDefault: false,
  note: "",
  operators: [],
  parents: [],
  valueType: null,
} satisfies Partial<GraphQLData<Attribute>>;

/** How a filter may compare each kind of value, the default first. */
export const LIBRARY_OPERATORS: Readonly<
  Record<LibraryValueType, readonly ConditionOperator[]>
> = {
  category: [ConditionOperator.IS, ConditionOperator.ANY],
  number: [
    ConditionOperator.IS,
    ConditionOperator.BETWEEN,
    ConditionOperator.AT_LEAST,
    ConditionOperator.AT_MOST,
    ConditionOperator.GREATER_THAN,
    ConditionOperator.LESS_THAN,
    ConditionOperator.ANY,
  ],
  text: [
    ConditionOperator.CONTAINS,
    ConditionOperator.IS,
    ConditionOperator.STARTS_WITH,
    ConditionOperator.ANY,
  ],
};

/** What the search box looks in; no value's slug starts so. */
export const LIBRARY_SEARCH_ATTRIBUTE = "about-any-field";

/** The groups attributes are listed under, by slugs no value has. */
export const LIBRARY_ROOTS = [
  { name: "Author", note: "Who wrote it", slug: "about-authors" },
  { name: "Text", note: "What it is called", slug: "about-texts" },
  { name: "Source", note: "Where the text is from", slug: "about-sources" },
  {
    name: "Inscription",
    note: "What is known of an inscription",
    slug: "about-inscriptions",
  },
  { name: "Length", note: "How long it is", slug: "about-lengths" },
] as const;

/** Every attribute, in menu order. */
export const LIBRARY_ATTRIBUTES: readonly LibraryAttributeDefinition[] = [
  {
    isGroupingDefault: true,
    name: "Author",
    note: "Who wrote the text",
    properties: AUTHOR_PROPERTIES,
    root: "about-authors",
    slug: "author",
    uses: ["group", "sort", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    isSelectingDefault: true,
    name: "Author full name",
    note: "The author's name in full",
    root: "about-authors",
    slug: "author-full-name",
    uses: ["sort", "select"],
    valueType: AttributeValueType.TEXT,
  },
  {
    isSelectingDefault: true,
    name: "Era",
    note: "The period the author belongs to",
    root: "about-authors",
    slug: "era",
    uses: ["group", "sort", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    isSelectingDefault: true,
    name: "Author years",
    note: "When the author lived; years before the common era are negative",
    operators: YEARS_OPERATORS,
    root: "about-authors",
    slug: "author-years",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
  {
    isGroupingDefault: true,
    name: "Work",
    note: "The whole the text is part of",
    properties: ["author", ...AUTHOR_PROPERTIES],
    root: "about-texts",
    slug: "work",
    uses: ["group", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    isSortingDefault: true,
    name: "Title",
    note: "What the text is called",
    root: "about-texts",
    slug: "title",
    uses: ["sort"],
    valueType: AttributeValueType.TEXT,
  },
  {
    name: "Any field",
    note: "The names, titles, places and other words of a text",
    operators: [ConditionOperator.CONTAINS],
    root: "about-texts",
    slug: LIBRARY_SEARCH_ATTRIBUTE,
    uses: [],
    valueType: AttributeValueType.TEXT,
  },
  {
    name: "Collection",
    note: "The library the text was taken from",
    root: "about-sources",
    slug: "collection",
    uses: ["group", "sort", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    name: "Edition",
    note: "The published version",
    root: "about-sources",
    slug: "edition",
    uses: ["sort", "select"],
    valueType: AttributeValueType.TEXT,
  },
  {
    name: "Editors",
    note: "Who edited the edition",
    root: "about-sources",
    slug: "editors",
    uses: ["select"],
    valueType: AttributeValueType.TEXT,
  },
  {
    name: "Print year",
    note: "When the edition was printed",
    root: "about-sources",
    slug: "print-year",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
  {
    name: "Province",
    note: "The Roman province it was found in",
    root: "about-inscriptions",
    slug: "province",
    uses: ["group", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    name: "Inscription type",
    note: "What it was written for",
    root: "about-inscriptions",
    slug: "inscription-type",
    uses: ["group", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    name: "Material",
    note: "What it is written on",
    root: "about-inscriptions",
    slug: "material",
    uses: ["group", "select"],
    valueType: AttributeValueType.CATEGORY,
  },
  {
    name: "Find spot",
    note: "Where it was found",
    root: "about-inscriptions",
    slug: "find-spot",
    uses: ["select"],
    valueType: AttributeValueType.TEXT,
  },
  {
    name: "Inscription years",
    note: "When it was made; years before the common era are negative",
    operators: YEARS_OPERATORS,
    root: "about-inscriptions",
    slug: "inscription-years",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
  {
    name: "Line count",
    note: "How many lines it has",
    root: "about-lengths",
    slug: "line-count",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
  {
    name: "Word count",
    note: "How many words it has",
    root: "about-lengths",
    slug: "word-count",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
  {
    name: "Recognised word count",
    note: "How many of its words the dictionary knows",
    root: "about-lengths",
    slug: "recognised-word-count",
    uses: ["sort", "select"],
    valueType: AttributeValueType.NUMBER,
  },
];

/** The eras in order, each slug its stored value in lowercase. */
export const LIBRARY_ERAS: readonly LibraryValueRow[] = authorEras.map(
  (era) => ({
    attribute: "era",
    name: era,
    note: null,
    slug: era.toLowerCase(),
  }),
);

/** What a facet query may total over a heading's texts. */
export const LIBRARY_METRICS: readonly GraphQLData<AttributeMetric>[] = [
  { name: "Texts", note: "How many texts there are", slug: "texts" },
  { name: "Works", note: "How many works they belong to", slug: "works" },
  {
    name: "Total words",
    note: "The words of every text together",
    slug: "total-words",
  },
];

/** Every value read from data that some text carries, a row each. */
export const LIBRARY_VALUES_SQL = `select attribute, slug, name, note from (
select 'author' as attribute, slug, name, null as note, lower(name) as sort_key from authors where slug in (select author_slug from texts)
union all
select 'work', slug, title, 'A work by ' || author_name, title_sort_key from works where slug in (select work_slug from texts)
union all
${TEXT_VALUES_SQL}
) as listed`;

/** Each attribute's values by name, titles in numeric order. */
export const LIBRARY_VALUES_SORT = ["attribute", "sort_key", "slug"] as const;
