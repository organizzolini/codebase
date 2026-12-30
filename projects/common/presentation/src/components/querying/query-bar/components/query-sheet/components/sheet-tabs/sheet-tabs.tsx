import { SheetBack } from "../sheet-back/sheet-back";
import { SheetButtons } from "../sheet-buttons/sheet-buttons";

import type { QuerySheetRow, QuerySheetView } from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Every strip, the attribute strip shown, and what a press turns to. */
export interface SheetTabsProperties {
  className?: string | undefined;
  current: string | undefined;
  onView: (view: QuerySheetView) => void;
  rows: readonly QuerySheetRow[];
}

// 🧩 Component

/**
 * Renders the attribute strips as tabs, beside the way back to every strip.
 */
export function SheetTabs(
  properties: Readonly<SheetTabsProperties>,
): ReactNode {
  const { className, current, onView, rows } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sheet-tabs"
    >
      <SheetBack
        className="min-h-11 min-w-11"
        onBack={() => {
          onView({ left: current, menu: "rest" });
        }}
        isIconOnly
      />
      <SheetButtons
        className="bg-muted/50 grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-1 rounded-lg border p-1"
        current={current}
        onPick={(row) => {
          onView(row.view);
        }}
        rows={rows.filter(({ view }) => view.menu !== "rest")}
        isTabs
      />
    </div>
  );
}
