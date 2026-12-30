import {
  LIBRARY_ERAS,
  LIBRARY_SEARCH_ATTRIBUTE,
} from "../../../library-attributes/library-attributes.constants";

import type { LibraryColumn, LibraryEntity } from "./library-map.types";

// 🔐 Private Constants

/** A category's slug, its values in the order of their names. */
const categoryOf = (slug: string, name: string): LibraryColumn => ({
  kind: "category",
  slug,
  sort: `lower(${name})`,
});

/** The stored era as its slug, in the order of the eras. */
const eraOf = (era: string): LibraryColumn => {
  const caseOf = (values: readonly string[]): string => {
    const cases = LIBRARY_ERAS.map(
      ({ name }, index) => `when '${name}' then '${String(values[index])}'`,
    );

    return `case ${era} ${cases.join(" ")} end`;
  };

  return {
    kind: "category",
    slug: caseOf(LIBRARY_ERAS.map(({ slug }) => slug)),
    sort: caseOf(LIBRARY_ERAS.map((_era, place) => String(place))),
  };
};

/** A number's column. */
const numberOf = (sql: string): LibraryColumn => ({ kind: "number", sql });

/** A text's column, sorted by its letters unless `sort` says otherwise. */
const textOf = (sql: string, sort = `lower(${sql})`): LibraryColumn => ({
  kind: "text",
  sort,
  sql,
});

// 🔑 Public Constants

/** Every text beside its author and its work, one of each. */
export const LIBRARY_TEXTS =
  "texts left join authors on authors.slug = texts.author_slug left join works on works.slug = texts.work_slug";

/** Each attribute over `LIBRARY_TEXTS`, but its entities' own properties. */
export const LIBRARY_COLUMNS: ReadonlyMap<string, LibraryColumn> = new Map([
  [
    LIBRARY_SEARCH_ATTRIBUTE,
    {
      kind: "search",
      terms: [
        "authors.name",
        "authors.full_name",
        "texts.title",
        // A search that names a work finds the texts it holds.
        "works.title",
        "texts.edition",
        "texts.editors",
        "texts.province",
        "texts.find_spot",
        "texts.inscription_type",
        "texts.material",
        "texts.collection",
      ],
    },
  ],
  ["author", categoryOf("texts.author_slug", "authors.name")],
  ["collection", categoryOf("texts.collection_slug", "texts.collection")],
  ["edition", textOf("texts.edition")],
  ["editors", textOf("texts.editors")],
  // A text is grouped by it, which no property can be.
  ["era", eraOf("texts.era")],
  ["find-spot", textOf("texts.find_spot")],
  [
    "inscription-type",
    categoryOf("texts.inscription_type_slug", "texts.inscription_type"),
  ],
  [
    "inscription-years",
    { end: "texts.end_year", kind: "years", start: "texts.start_year" },
  ],
  ["line-count", numberOf("texts.line_count")],
  ["material", categoryOf("texts.material_slug", "texts.material")],
  ["print-year", numberOf("texts.print_year")],
  ["province", categoryOf("texts.province_slug", "texts.province")],
  ["recognised-word-count", numberOf("texts.recognised_word_count")],
  ["title", textOf("texts.title", "texts.title_sort_key")],
  ["word-count", numberOf("texts.word_count")],
  [
    "work",
    { kind: "category", slug: "texts.work_slug", sort: "works.title_sort_key" },
  ],
] satisfies [string, LibraryColumn][]);

/** What an author and a work are, by the attribute they head. */
export const LIBRARY_ENTITIES: ReadonlyMap<string, LibraryEntity> = new Map([
  [
    "author",
    {
      columns: new Map<string, LibraryColumn>([
        ["author-full-name", textOf("authors.full_name")],
        [
          "author-years",
          {
            end: "authors.end_year",
            kind: "years",
            start: "authors.start_year",
          },
        ],
        ["era", eraOf("authors.era")],
      ]),
      table: "authors",
    },
  ],
  [
    "work",
    {
      columns: new Map<string, LibraryColumn>([
        ["author", categoryOf("works.author_slug", "works.author_name")],
        ["author-full-name", textOf("works.author_full_name")],
        [
          "author-years",
          {
            end: "works.author_end_year",
            kind: "years",
            start: "works.author_start_year",
          },
        ],
        ["era", eraOf("works.era")],
      ]),
      table: "works",
    },
  ],
] satisfies [string, LibraryEntity][]);
