import { STRIP_ORDER } from "../../../../query-bar.constants";
import { usePickedCount } from "../use-picked-count/use-picked-count";

import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { QuerySheetRow } from "../../query-sheet.types";
import type {
  SheetRowsOptions,
  UseSheetRowsResult,
} from "./use-sheet-rows.types";

// 🔐 Private Constants

const NAMES: Readonly<Record<AttributeStrip, string>> = {
  filter: "Filter",
  group: "Group",
  select: "Select",
  sort: "Sort",
};

// 🧩 Hook

/**
 * Puts the attribute strips and the entries in one order, a desktop's or its reverse.
 */
export function useSheetRows(): UseSheetRowsResult {
  // 🪝 Hooks
  const { countPicked } = usePickedCount();

  // 🏗 Setup
  const toRows = (options: Readonly<SheetRowsOptions>): QuerySheetRow[] => {
    const { entries, icons, isReversed, query, strips } = options;
    const counts = countPicked(query);
    // With no selection, a page shows what it does by default.
    const isDefault = query.selecting === undefined;
    const rows: QuerySheetRow[] = [
      ...strips.map((strip) => ({
        count: counts[strip],
        icon: icons[strip],
        // A phone's bar has no room for one button more.
        isListedOnly: strip === "select",
        name: NAMES[strip],
        strip,
        value:
          counts[strip] > 0
            ? `${counts[strip]} picked`
            : strip === "select" && isDefault
              ? "Default"
              : "None",
        view: { menu: strip },
      })),
      ...entries.map(({ icon, isListedOnly, label, strip, value }) => ({
        count: 0,
        icon,
        isListedOnly,
        name: label,
        strip,
        value,
        view: { entry: label, menu: "list" as const },
      })),
    ];
    const ordered: QuerySheetRow[] = [];

    // A page's own strips name none, so they come last on a desktop.
    for (const strip of [...STRIP_ORDER, undefined]) {
      const placed = rows.filter((row) => row.strip === strip);

      if (isReversed) ordered.unshift(...placed);
      else ordered.push(...placed);
    }

    return ordered;
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toRows };
}
