import type { LibraryText } from "../../library-page.types";
import type { Attribute } from "@codebase/presentation";

// 🏷️ Types

/** What words the library's values. */
export interface UseLibraryValuesResult {
  /** Finds each search in a heading's property, in any case. */
  findMatches: (
    field: string,
    text: string,
    searches: readonly string[],
  ) => LibraryText["matches"];
  /** Words a span of years, such as "70 BCE–19 CE". */
  formatYears: (start: null | number, end: null | number) => string;
  /** Words a property's values, or nothing when none is known. */
  toValueText: (
    property: Readonly<{ slug: string; values: readonly string[] }>,
    attributes: readonly Attribute[],
  ) => string;
}
