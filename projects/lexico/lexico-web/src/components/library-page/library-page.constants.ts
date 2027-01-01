import { EMPTY_ATTRIBUTES } from "../dictionary-page/dictionary-page.constants";

import type { ApiLibraryAttributes } from "./library-page.types";
import type {
  QueryCatalogOption,
  QuerySearchWay,
} from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the page lists, which its reads' keys start with. */
export const LIBRARY_NOUN = "texts";

/** The layout of a link that names none, which the link leaves out. */
export const LIBRARY_DEFAULT_LAYOUT = "list";

/** The layouts the texts can be drawn in, the default first. */
export const LIBRARY_LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: LIBRARY_DEFAULT_LAYOUT },
  { name: "Grid", slug: "grid" },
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
