import { useRef as useReference } from "react";

import { Button } from "../../../../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
} from "../../../../ui/drawer";
import { ARRANGEMENT_STRIPS, STRIP_ICONS } from "../../query-bar.constants";
import { useFacetEdits } from "../facet-actions/hooks/use-facet-edits/use-facet-edits";

import { SheetAttributes } from "./components/sheet-attributes/sheet-attributes";
import { SheetBar } from "./components/sheet-bar/sheet-bar";
import { SheetList } from "./components/sheet-list/sheet-list";
import { SheetTabs } from "./components/sheet-tabs/sheet-tabs";
import { useSheetRows } from "./hooks/use-sheet-rows/use-sheet-rows";
import { useSheetView } from "./hooks/use-sheet-view/use-sheet-view";

import type { QueryBarIcons } from "../../query-bar.types";
import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  QuerySheetEntry,
  QuerySheetRow,
  QuerySheetView,
} from "./query-sheet.types";
import type { DrawerRootChangeEventDetails } from "@base-ui/react/drawer";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The width beside a page; the drawer fits height to content. */
const SIDE_WIDTH =
  "data-[swipe-axis=x]:[--drawer-content-width:min(25rem,100vw)] data-[swipe-axis=x]:sm:[--drawer-content-width:25rem]";

// 🔖 Type

/** Where the bar and sheet sit, what they edit, and the rest. */
export interface QuerySheetProperties extends QuerySheetBinding {
  className?: string | undefined;
  /** The words of the button that closes the sheet, such as a count of results. */
  closeLabel?: ReactNode;
  /** The rest, listed with the attribute strips behind the ellipsis. */
  entries?: readonly QuerySheetEntry[] | undefined;
  /** The buttons' icons; the strips' own without it. */
  icons?: QueryBarIcons | undefined;
  /** The strips drawn; all of them without it. */
  strips?: readonly AttributeStrip[] | undefined;
  /** A phone's bar below a sheet, or buttons beside a drawer the page is used past. */
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders the strips as buttons that open a sheet, and an ellipsis that lists them all.
 */
export function QuerySheet(
  properties: Readonly<QuerySheetProperties>,
): ReactNode {
  const {
    className = "",
    closeLabel = "Close",
    entries = [],
    icons = STRIP_ICONS,
    strips = ARRANGEMENT_STRIPS,
    variant,
    ...binding
  } = properties;
  const { onChange, query } = binding;

  // 🪝 Hooks
  const { tidyFilters } = useFacetEdits();
  const { toRows } = useSheetRows();
  const { either, setView, view } = useSheetView(query);
  /** The button the sheet hands the focus back to. */
  const opener = useReference<HTMLElement | null>(null);

  // 🏗 Setup
  const isBottom = variant === "bottom";
  const rows = toRows({ entries, icons, isReversed: isBottom, query, strips });
  const { entry, held } = toShown(view, rows, entries);
  const isModal = isBottom && entry?.keepsPage !== true;

  // 💪 Handlers
  // Leaving an "or" makes plain whatever it left alone.
  const turnTo = (next?: QuerySheetView): void => {
    if (either !== undefined) {
      const tidied = tidyFilters(query);

      if (tidied !== query) onChange(tidied);
    }

    setView(next);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-sheet"
    >
      <SheetBar
        held={held}
        onPick={(next, button) => {
          opener.current = button;
          turnTo(toShown(next, rows, entries).held === held ? undefined : next);
        }}
        rows={rows}
        variant={variant}
      />
      <Drawer
        disablePointerDismissal={!isModal}
        modal={isModal}
        onOpenChange={(isOpen, details) => {
          // The page beside a drawer keeps its own Escape.
          if (isOpen || (!isModal && isPageEscape(details))) return;

          turnTo();
        }}
        open={view !== undefined}
        swipeDirection={isBottom ? "down" : "right"}
      >
        <DrawerContent
          className={SIDE_WIDTH}
          finalFocus={opener}
        >
          <DrawerTitle className="sr-only">Query</DrawerTitle>
          {view === undefined ? null : view.menu === "list" ? (
            <SheetList
              className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 *:shrink-0"
              entry={entry}
              left={view.left}
              onClose={() => {
                setView(undefined);
              }}
              onView={setView}
              rows={rows}
            />
          ) : (
            <div
              className="flex min-h-0 flex-1 flex-col"
              onKeyDown={(event) => {
                // An "or" is one step out from what is inside it.
                if (event.key === "Escape" && either !== undefined) {
                  event.stopPropagation();
                  turnTo({ menu: "filter" });
                }
              }}
              role="presentation"
            >
              <SheetTabs
                className="flex shrink-0 items-center p-2"
                current={held}
                onView={turnTo}
                rows={rows}
              />
              <SheetAttributes
                key={view.menu}
                {...binding}
                either={either}
                onScope={(next) => {
                  turnTo({ either: next, menu: "filter" });
                }}
                strip={view.menu}
              />
            </div>
          )}
          {entry?.keepsPage ? null : (
            <SheetFooter
              label={closeLabel}
              onClose={() => {
                turnTo();
              }}
            />
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

// 🔏 Private Functions

/** Whether an Escape was pressed outside any dialog, as in the page. */
function isPageEscape({
  event,
  reason,
}: DrawerRootChangeEventDetails): boolean {
  const { target } = event;

  return (
    reason === "escape-key" &&
    target instanceof Element &&
    target.closest('[role="dialog"]') === null
  );
}

/** The sheet's closing button. */
function SheetFooter({
  label,
  onClose,
}: Readonly<{ label: ReactNode; onClose: () => void }>): ReactNode {
  return (
    <DrawerFooter className="p-3 pt-2">
      <Button
        className="h-auto min-h-12 whitespace-normal"
        onClick={onClose}
      >
        {label}
      </Button>
    </DrawerFooter>
  );
}

/** The entry a view draws, and the name of the button that opens it. */
function toShown(
  view: QuerySheetView | undefined,
  rows: readonly QuerySheetRow[],
  entries: readonly QuerySheetEntry[],
): Readonly<{ entry?: QuerySheetEntry | undefined; held: string | undefined }> {
  if (view === undefined) return { held: undefined };

  if (view.menu !== "list") {
    return { held: rows.find(({ strip }) => strip === view.menu)?.name };
  }

  return {
    entry: entries.find(({ label }) => label === view.entry),
    held: view.entry ?? "list",
  };
}
