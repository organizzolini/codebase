import { useCallback } from "react";

import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { COUNT_FORMAT } from "../../../../../query-pager/query-pager.constants";
import { CUSTOM_VIEW } from "../../../../query-bar.constants";

import type { UseQueryCatalogResult } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { QueryCatalog, QueryState } from "../../../../query-bar.types";
import type { SelectChoices } from "../../../presentation-strips/components/select-strip/select-strip.types";
import type { QuerySheetEntry } from "../../../query-sheet/query-sheet.types";
import type { SheetSettingName } from "../../arrangement-sheet.types";
import type { UseSheetEntriesResult } from "./use-sheet-entries.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Words the sheet's closing button and lists its rows.
 */
export function useSheetEntries(): UseSheetEntriesResult {
  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toSheetEntries = useCallback(
    (
      options: Readonly<{
        catalog: QueryCatalog;
        /** What the Select strip offers, by `toSharedChoices`. */
        choices: SelectChoices | undefined;
        /** The strips the page does not draw. */
        hidden?: readonly string[] | undefined;
        value: QueryState;
        view: string;
      }>,
      render: (setting: SheetSettingName) => ReactNode,
    ): QuerySheetEntry[] => toSheetEntriesUsing(nameOf, options, render),
    [nameOf],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCloseLabel, toSheetEntries };
}

// 🔏 Private Functions

/** The words of the button that closes the sheet: how much there is to see. */
function toCloseLabel(
  { grouping, viewing }: QueryState,
  total: number | undefined,
): string | undefined {
  if (total === undefined) return undefined;

  const isGrouped = (grouping?.levels ?? []).length > 0;

  // A view may group by levels only its page knows, so its total goes unnamed.
  if (viewing !== undefined && !isGrouped) return "Show results";

  const noun = isGrouped ? "group" : "result";

  return `Show ${COUNT_FORMAT.format(total)} ${noun}${total === 1 ? "" : "s"}`;
}

/**
 * The strips behind the sheet's fourth button that the catalog offers, each
 * with its setting.
 */
function toSheetEntriesUsing(
  nameOf: UseQueryCatalogResult["nameOf"],
  {
    catalog,
    choices,
    hidden = [],
    value,
    view,
  }: Readonly<{
    catalog: QueryCatalog;
    /** What the Select strip offers, by `toSharedChoices`. */
    choices: SelectChoices | undefined;
    /** The strips the page does not draw. */
    hidden?: readonly string[] | undefined;
    value: QueryState;
    view: string;
  }>,
  render: (setting: SheetSettingName) => ReactNode,
): QuerySheetEntry[] {
  const { displays, layouts, metrics = [], views } = catalog;
  const { display, layout, pagination, selecting, viewing } = value;
  const shown = displays.flatMap(({ name, slug }) =>
    display.includes(slug) ? [name] : [],
  );
  // The Select strip's own test.
  const isSelectable = metrics.length > 0 || (choices?.offered.length ?? 0) > 0;

  const picked =
    (selecting?.attributes.length ?? 0) + (selecting?.metrics?.length ?? 0);
  const selected = selecting === undefined ? "Default" : `${picked} picked`;
  const viewed =
    view === CUSTOM_VIEW.slug ? CUSTOM_VIEW.name : nameOf(views, view);
  // Each strip's setting; none leaves it out.
  const settings = [
    ["Layout", "layout", layouts.length > 0 && nameOf(layouts, layout)],
    ["Display", "display", displays.length > 0 && (shown.join(", ") || "None")],
    ["View", "view", (views.length > 0 || viewing !== undefined) && viewed],
    ["Select", "select", isSelectable && selected],
    ["Page", "page", `Page ${COUNT_FORMAT.format(pagination?.page ?? 1)}`],
  ] as const;
  const entries: QuerySheetEntry[] = [];

  for (const [label, key, setting] of settings) {
    if (setting !== false && !hidden.includes(key)) {
      entries.push({
        label,
        render: (): ReactNode => render(key),
        value: setting,
      });
    }
  }

  return entries;
}
