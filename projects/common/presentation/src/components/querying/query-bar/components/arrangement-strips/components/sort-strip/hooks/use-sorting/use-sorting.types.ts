import type { QueryMenuLimit } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type { QuerySortLevel } from "../../../../../../query-bar.types";
import type { SortLimitContext, SortPickContext } from "../../sort-strip.types";

// 🏷️ Types

/** DOCT:use-sorting */
export interface UseSortingResult {
  toApplied: (
    levels: readonly QuerySortLevel[],
    added: string | undefined,
    sets?: readonly (readonly string[])[],
  ) => QuerySortLevel[];
  toChosenBeside: (
    levels: readonly QuerySortLevel[],
    options1: QuerySortLevel,
    sets: readonly (readonly string[])[],
  ) => QuerySortLevel[] | undefined;
  toPickedLevels: (
    picked: readonly string[],
    options1: Readonly<SortPickContext>,
  ) => QuerySortLevel[] | undefined;
  toReplaced: (
    levels: readonly QuerySortLevel[],
    options1: Readonly<{ field: string; level: QuerySortLevel }>,
    sets?: readonly (readonly string[])[],
  ) => QuerySortLevel[];
  toSortLimit: (
    levels: readonly QuerySortLevel[],
    options1: Readonly<SortLimitContext>,
  ) => QueryMenuLimit | undefined;
  toStandingKept: (
    levels: readonly QuerySortLevel[],
    standing: QuerySortLevel | undefined,
  ) => QuerySortLevel[];
}
