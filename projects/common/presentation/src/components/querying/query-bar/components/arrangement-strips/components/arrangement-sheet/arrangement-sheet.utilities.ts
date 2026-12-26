import { COUNT_FORMAT } from "../../../../../query-pager/query-pager.constants";
import { CUSTOM_VIEW } from "../../../../query-bar.constants";
import { nameOf } from "../../../../query-bar.utilities";

import type { AttributeCatalog, QueryState } from "../../../../query-bar.types";
import type { QuerySheetEntry } from "../../../query-sheet/query-sheet.types";
import type { SheetSettingName } from "./arrangement-sheet.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * The strips behind the sheet's fourth button that the catalog offers, each
 * with its setting.
 */
export function toSheetEntries(
  {
    catalog,
    value,
    view,
  }: Readonly<{ catalog: AttributeCatalog; value: QueryState; view: string }>,
  render: (setting: SheetSettingName) => ReactNode,
): QuerySheetEntry[] {
  const { attributes, displays, layouts, metrics = [], views } = catalog;
  const { display, layout, pagination, selecting, viewing } = value;
  const shown = displays.flatMap(({ name, slug }) =>
    display.includes(slug) ? [name] : [],
  );
  let isSelectable = metrics.length > 0;

  // Loops rather than callbacks keep these call stacks shallow.
  for (const attribute of attributes) {
    isSelectable ||= attribute.isSelectable === true;
  }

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
    if (setting !== false) {
      entries.push({
        label,
        render: (): ReactNode => render(key),
        value: setting,
      });
    }
  }

  return entries;
}

// 🔏 Private Functions
