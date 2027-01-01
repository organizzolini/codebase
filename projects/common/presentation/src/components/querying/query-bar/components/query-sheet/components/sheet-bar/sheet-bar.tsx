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
  /** Whether the screen is too narrow for a button per strip. */
  isPhone: boolean;
  onPick: (view: QuerySheetView, button: HTMLElement) => void;
  /** Every strip, in order; on a phone, the ellipsis lists those with no button. */
  rows: readonly QuerySheetRow[];
}

// 🧩 Component

/**
 * Renders the buttons that open the sheet: floating at the bottom of the screen.
 */
export function SheetBar(properties: Readonly<SheetBarProperties>): ReactNode {
  const { className, held, isPhone, onPick, rows } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const drawn = isPhone ? rows.filter((row) => !row.isListedOnly) : rows;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {/* Keeps the end of the page clear of the floating bar. */}
      <div
        aria-hidden="true"
        className="h-24 shrink-0"
        data-testid="query-sheet-room"
      />
      <div
        className={cn(
          "bg-popover fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-sm items-center rounded-2xl border p-1 shadow-lg md:w-fit md:max-w-none md:gap-1",
          className,
        )}
        data-testid="query-sheet-bar"
        onMouseDown={(event) => {
          // An open sheet that lost the focus here could not hand it back.
          event.preventDefault();
        }}
        role="presentation"
      >
        <SheetButtons
          current={held}
          onPick={(row, button) => {
            onPick(row.view, button);
          }}
          rows={drawn}
        />
        {isPhone ? (
          <Button
            aria-expanded={held === "list"}
            aria-haspopup="dialog"
            aria-label="All options"
            className="min-h-11 min-w-0 flex-1 px-0"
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
        ) : null}
      </div>
    </>
  );
}
