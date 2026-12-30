import type {
  LibraryAttributesQuery,
  LibraryTextsQuery,
} from "../../graphql/generated/operations";
import type { DictionaryCatalog } from "../dictionary-page/dictionary-page.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** Everything a query of the library can name, as the API lists it. */
export type ApiLibraryAttributes = LibraryAttributesQuery["libraryAttributes"];

/** The query bar's catalog, knowing what the page opens with. */
export interface LibraryCatalog extends DictionaryCatalog {
  /** What a query that names no grouping is grouped by, once read. */
  defaultGrouping?: QueryState["grouping"];
}

/** One match range the API reports for a field's value. */
export type LibraryMatchRow = LibraryText["matches"][number];

/** One text as a page of results lists it. */
export type LibraryText =
  LibraryTextsQuery["libraryTextsByPath"][number]["texts"][number];
