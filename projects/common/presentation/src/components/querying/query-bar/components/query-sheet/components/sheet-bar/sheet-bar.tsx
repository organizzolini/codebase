import { cn } from "cn";

import { Button } from "../../../../../../ui/button";
import { SheetButtons } from "../sheet-buttons/sheet-buttons";

import type { QueryBarIcons } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { QuerySheetEntry } from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The counts, the rest, the bar's place and its press. */
export interface SheetBarProperties {
  className?: string | undefined;
  counts: Readonly<Record<AttributeStrip, number>>;
  entries: readonly QuerySheetEntry[];
  /** Which button's sheet is open. */
  held: string | undefined;
  icons?: QueryBarIcons | undefined;
  onPick: (menu: "rest" | AttributeStrip, button: HTMLElement) => void;
  strips?: readonly AttributeStrip[] | undefined;
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders the buttons that open the sheet: floating at the bottom of a phone, or in the page.
 */
export function SheetBar(properties: Readonly<SheetBarProperties>): ReactNode {
  const { className, counts, entries, held, onPick, variant } = properties;
  const isBottom = variant === "bottom";
  const labels = entries.map(({ label }) => label);

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {/* Keeps the end of the page clear of the floating bar. */}
      {isBottom ? (
        <div
          aria-hidden="true"
          className="h-24"
          data-testid="query-sheet-room"
        />
      ) : null}
      <div
        className={cn(
          "flex items-center gap-1",
          isBottom
            ? "bg-popover fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm justify-around rounded-2xl border p-1 shadow-lg"
            : "flex-wrap",
          className,
        )}
        data-testid="query-sheet-bar"
      >
        <SheetButtons
          counts={counts}
          current={held}
          icons={properties.icons}
          onPick={onPick}
          strips={properties.strips}
        />
        {entries.length === 0 ? null : (
          <Button
            aria-expanded={held === "rest"}
            aria-haspopup="dialog"
            aria-label={`${entries.length} more: ${labels.join(", ")}`}
            className="min-h-11 min-w-11"
            onClick={(event) => {
              onPick("rest", event.currentTarget);
            }}
            variant="ghost"
          >
            +{entries.length}
          </Button>
        )}
      </div>
    </>
  );
}
