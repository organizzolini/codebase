import { useQueryCatalog, useResultFormat } from "@codebase/presentation";

import { LIBRARY_SEARCHED_PROPERTIES } from "../../library-page.constants";

import type { LibraryText } from "../../library-page.types";
import type { UseLibraryValuesResult } from "./use-library-values.types";

// 🧩 Hook

/**
 * Words what the library knows of a text or an author.
 */
export function useLibraryValues(): UseLibraryValuesResult {
  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();
  const { formatValue } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers
  const toValueText: UseLibraryValuesResult["toValueText"] = (
    { slug, values },
    attributes,
  ) => {
    const [first = "", last] = values;
    const attribute = attributes.find((row) => row.slug === slug);

    // Only a span of years has two values, either of which may be unknown.
    if (last !== undefined) return formatYears(toYear(first), toYear(last));
    if (first === "") return "";
    if (attribute?.valueType === "NUMBER") return formatValue(Number(first));

    return attribute?.valueType === "CATEGORY"
      ? nameOf(attributes, first)
      : first;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { findMatches, formatYears, toValueText };
}

// 🔏 Private Functions

/** The places of each search in a property that a search looks in. */
function findMatches(
  field: string,
  text: string,
  searches: readonly string[],
): LibraryText["matches"] {
  if (!LIBRARY_SEARCHED_PROPERTIES.has(field)) return [];

  return searches
    .map((search) => search.trim())
    .filter((search) => search !== "")
    .flatMap((search) => {
      // Every sign a pattern gives a meaning is taken as it is written.
      const pattern = new RegExp(
        search.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`),
        "giu",
      );

      return [...text.matchAll(pattern)].map(({ 0: { length }, index }) => ({
        end: index + length,
        field,
        start: index,
      }));
    });
}

/** A year as the era labels it: BCE for negative years. */
function formatYear(year: number): string {
  return year < 0 ? `${String(-year)} BCE` : `${String(year)} CE`;
}

/** A span of years, the unknown left out. */
function formatYears(start: null | number, end: null | number): string {
  return [start, end]
    .filter((year): year is number => year !== null)
    .map((year) => formatYear(year))
    .join("–");
}

/** A year the API writes, empty when unknown. */
function toYear(value: string): null | number {
  return value === "" ? null : Number(value);
}
