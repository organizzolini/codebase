import { useMemo } from "react";

import { LIBRARY_RANGE_SIZE } from "../../../components/library/library-text-tree/library-text-tree-api.constants";

import { useTitleNumerals } from "./hooks/use-title-numerals/use-title-numerals";

import type { LibraryTextRow } from "../../../components/library/library-grid/library-grid.types";
import type {
  LibraryNumbered,
  LibraryNumberGroup,
  LibraryTextLevel,
} from "../../../components/library/library-text-tree/library-text-tree.types";
import type { UseLibraryTextTreeResult } from "./use-library-text-tree.types";

// 🧩 Hook

/**
 * Merges, numbers and splits the levels of the library's text tree.
 */
export function useLibraryTextTree(): UseLibraryTextTreeResult {
  // 🪝 Hooks
  const { trailingNumerals } = useTitleNumerals();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Reads a title ending in a number or a two-number range. */
    const numberedOf = (row: LibraryTextRow): LibraryNumbered | null => {
      const tokens = row.text.title
        .replaceAll(/\s*[-–—]\s*/gu, " ")
        .trim()
        .split(/\s+/u);
      const values = trailingNumerals(tokens);
      const first = values[0];
      const last = values.at(-1);
      const prefix = tokens.slice(0, tokens.length - values.length);
      const isArabic = /\d/u.test(tokens.at(-1) ?? "");
      if (
        first === undefined ||
        last === undefined ||
        values.length > 2 ||
        (prefix.length === 0 && !isArabic)
      ) {
        return null;
      }
      return {
        first,
        label:
          first === last ? String(first) : `${String(first)}–${String(last)}`,
        last,
        prefix: prefix.join(" "),
        row,
      };
    };
    /**
     * The label of a group of numbered Texts: "Carmina 21–40", or "" when the group is the whole level.
     */
    const rangeLabel = (
      items: readonly LibraryNumbered[],
      isSplit: boolean,
    ): string => {
      const first = items[0];
      const last = items.at(-1);
      if (!isSplit || first === undefined || last === undefined) {
        return "";
      }
      const prefix = items.every((item) => item.prefix === first.prefix)
        ? `${first.prefix} `
        : "";
      return `${prefix}${String(first.first)}–${String(last.last)}`;
    };
    /** Splits a level of Texts into rows and groups of numbered buttons. */
    const splitLevel = (
      rows: readonly LibraryTextRow[],
      depth: number,
    ): LibraryTextLevel => {
      const numbered: LibraryNumbered[] = [];
      const others: LibraryTextRow[] = [];
      for (const row of rows) {
        const item = depth > 0 && row.childCount === 0 ? numberedOf(row) : null;
        if (item === null) {
          others.push(row);
        } else {
          numbered.push(item);
        }
      }
      if (numbered.length < 2) {
        return { groups: [], rows: [...rows] };
      }

      numbered.sort((a, b) => a.first - b.first || a.last - b.last);
      const groups: LibraryNumberGroup[] = [];
      for (
        let start = 0;
        start < numbered.length;
        start += LIBRARY_RANGE_SIZE
      ) {
        const items = numbered.slice(start, start + LIBRARY_RANGE_SIZE);
        groups.push({
          items,
          label: rangeLabel(items, numbered.length > LIBRARY_RANGE_SIZE),
        });
      }
      return { groups, rows: others };
    };
    /** Appends the rows a page brought, skipping any already held. */
    const mergeRows = (
      current: readonly LibraryTextRow[],
      loaded: readonly LibraryTextRow[],
    ): LibraryTextRow[] => {
      const known = new Set(current.map(({ text }) => text.id));
      return [...current, ...loaded.filter(({ text }) => !known.has(text.id))];
    };

    return { mergeRows, numberedOf, splitLevel };
  }, [trailingNumerals]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
