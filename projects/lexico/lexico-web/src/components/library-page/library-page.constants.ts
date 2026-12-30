import * as z from "zod/mini";

import {
  AuthorEra,
  LibraryGroupField,
  LibrarySortDirection,
  LibrarySortField,
} from "../../graphql/generated/operations";
import { EMPTY_ATTRIBUTES } from "../dictionary-page/dictionary-page.constants";

import type { ApiLibraryAttributes } from "./library-page.types";
import type {
  QueryCatalogOption,
  QuerySearchWay,
} from "@codebase/presentation";

// 🔐 Private Constants

/** One whole-number bound of a range filter; anything else is dropped. */
const bound = z.catch(z.optional(z.int()), (): undefined => undefined);

/** A list of free-text values; an empty or malformed list is dropped. */
const textList = z.catch(
  z.optional(z.array(z.string().check(z.minLength(1))).check(z.minLength(1))),
  (): undefined => undefined,
);

/** One sort the URL carries: an attribute and its direction. */
const librarySortEntrySchema = z.object({
  direction: z.enum(LibrarySortDirection),
  field: z.enum(LibrarySortField),
});

// 🔑 Public Constants

/** The authors-per-page choices the Page menu offers. */
export const LIBRARY_LIMITS: readonly number[] = [10, 25, 50, 100];

/** Authors on one library page unless the URL asks for another limit. */
export const LIBRARY_PAGE_SIZE = 25;

/** The filters the library URL carries, flat, with a bad value dropped to no filter. */
export const libraryFilterShape = {
  authorYearsMaximum: bound,
  authorYearsMinimum: bound,
  eras: z.catch(
    z.optional(z.array(z.enum(AuthorEra)).check(z.minLength(1))),
    (): undefined => undefined,
  ),
  inscriptionTypes: textList,
  inscriptionYearsMaximum: bound,
  inscriptionYearsMinimum: bound,
  lineCountMaximum: bound,
  lineCountMinimum: bound,
  materials: textList,
  printYearsMaximum: bound,
  printYearsMinimum: bound,
  provinces: textList,
  wordCountMaximum: bound,
  wordCountMinimum: bound,
};

/** Validates the filters alone, dropping each bad one. */
export const libraryFilterSchema = z.object(libraryFilterShape);

/** Validates the search parameters the library URL carries; a bad value falls back to its default. */
export const librarySearchSchema = z.object({
  ...libraryFilterShape,
  group: z.catch(
    z.optional(z.array(z.enum(LibraryGroupField)).check(z.minLength(1))),
    (): undefined => undefined,
  ),
  limit: z.catch(
    z.optional(
      z.coerce
        .number()
        .check(z.refine((value) => LIBRARY_LIMITS.includes(value))),
    ),
    (): undefined => undefined,
  ),
  page: z.catch(
    z.optional(
      z.coerce.number().check(z.refine(Number.isInteger), z.positive()),
    ),
    (): undefined => undefined,
  ),
  search: z.catch(
    z.optional(
      z.pipe(
        z.transform((value) =>
          typeof value === "number" ? String(value) : value,
        ),
        z.string(),
      ),
    ),
    (): undefined => undefined,
  ),
  sort: z.catch(
    z.optional(z.array(librarySortEntrySchema).check(z.minLength(1))),
    (): undefined => undefined,
  ),
});

/** What the page lists, which its reads' keys start with. */
export const LIBRARY_NOUN = "texts";

/** The layout of a link that names none, which the link leaves out. */
export const LIBRARY_DEFAULT_LAYOUT = "list";

/** The layouts the texts can be drawn in, the default first. */
export const LIBRARY_LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: LIBRARY_DEFAULT_LAYOUT },
  { name: "Table", slug: "table" },
];

/** The one way the search box looks: in every field at once. */
export const LIBRARY_SEARCH: QuerySearchWay = {
  field: "about-any-field",
  operator: "CONTAINS",
};

/** What a heading stands for, or has, that a search looks in. */
export const LIBRARY_SEARCHED_PROPERTIES: ReadonlySet<string> = new Set([
  "author",
  "author-full-name",
  "collection",
  "inscription-type",
  "material",
  "province",
  "work",
]);

/** What stands for the API's answer until it is read. */
export const EMPTY_LIBRARY_ATTRIBUTES: ApiLibraryAttributes = {
  ...EMPTY_ATTRIBUTES,
  attributes: [],
  metrics: [],
};
