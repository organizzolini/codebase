import { cn } from "cn";
import { Ellipsis } from "lucide-react";

import { Button } from "../../../../../../ui/button";
import { SheetButtons } from "../sheet-buttons/sheet-buttons";

import type { QuerySheetRow, QuerySheetView } from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strips, the bar's place and its press. */
export interface SheetBarProperties {
  className?: string | undefined;
  /** The name of the button whose sheet is open, or "list" for the ellipsis. */
  held: string | undefined;
  onPick: (view: QuerySheetView, button: HTMLElement) => void;
  /** Every strip, in order; the list behind the ellipsis has them all. */
  rows: readonly QuerySheetRow[];
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders the buttons that open the sheet: floating at the bottom of a phone, or in the page.
 */
export function SheetBar(properties: Readonly<SheetBarProperties>): ReactNode {
  const { className, held, onPick, rows, variant } = properties;
  const isBottom = variant === "bottom";

  // 🪝 Hooks

  // 🏗 Setup
  // A phone draws all that fit; a desktop's Compact keeps to the attribute strips.
  const drawn = rows.filter(({ isListedOnly, view }) =>
    isBottom ? !isListedOnly : view.menu !== "list",
  );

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
          "flex items-center",
          isBottom
            ? "bg-popover fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-2xl border p-1 shadow-lg"
            : "flex-wrap gap-1",
          className,
        )}
        data-testid="query-sheet-bar"
      >
        <SheetButtons
          current={held}
          isFitted={isBottom}
          onPick={(row, button) => {
            onPick(row.view, button);
          }}
          rows={drawn}
        />
        <Button
          aria-expanded={held === "list"}
          aria-haspopup="dialog"
          aria-label="All options"
          className={cn(
            "min-h-11",
            isBottom ? "min-w-0 flex-1 px-0" : "min-w-11",
          )}
          onClick={(event) => {
            onPick({ menu: "list" }, event.currentTarget);
          }}
          variant="ghost"
        >
          <Ellipsis
            aria-hidden="true"
            className="size-5"
          />
        </Button>
      </div>
    </>
  );
}
