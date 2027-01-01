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

/** Pops up from the bar on a wide screen; the drawer fits height to content. */
const POPUP =
  "data-[swipe-direction=down]:md:bottom-19 data-[swipe-direction=down]:md:rounded-xl data-[swipe-direction=down]:md:border data-[swipe-direction=down]:md:[--closed-transform:translate3d(0,1rem,0)] md:mx-auto md:w-100 md:shadow-lg md:after:hidden md:data-ending-style:opacity-0 md:data-starting-style:opacity-0";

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
  /** A phone's sheet covers its page; a wider screen's leaves the page in use. */
  isPhone: boolean;
  /** The strips drawn; all of them without it. */
  strips?: readonly AttributeStrip[] | undefined;
}

// 🧩 Component

/**
 * Renders the strips as buttons that open a sheet, and a phone's ellipsis that lists them all.
 */
export function QuerySheet(
  properties: Readonly<QuerySheetProperties>,
): ReactNode {
  const {
    className = "",
    closeLabel = "Close",
    entries = [],
    icons = STRIP_ICONS,
    isPhone,
    strips = ARRANGEMENT_STRIPS,
    ...binding
  } = properties;
  const { onChange, query } = binding;

  // 🪝 Hooks
  const { tidyFilters } = useFacetEdits();
  const { toRows } = useSheetRows();
  const { either, setView, view } = useSheetView(query);
  /** The button the sheet hands the focus back to. */
  const opener = useReference<HTMLElement | null>(null);
  const root = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const rows = toRows({ entries, icons, query, strips });
  const { entry, held } = toShown(view, rows, entries);
  const keepsPage = entry?.keepsPage === true;
  const isModal = isPhone && !keepsPage;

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
      ref={root}
      className={className}
      data-testid="query-sheet"
    >
      <SheetBar
        held={held}
        isPhone={isPhone}
        onPick={(next, button) => {
          opener.current = button;
          turnTo(toShown(next, rows, entries).held === held ? undefined : next);
        }}
        rows={rows}
      />
      <Drawer
        disablePointerDismissal={keepsPage}
        modal={isModal}
        onOpenChange={(isOpen, details) => {
          if (isOpen || (!isModal && isElsewhere(details, root.current)))
            return;

          turnTo();
        }}
        open={view !== undefined}
        swipeDirection="down"
      >
        <DrawerContent
          className={POPUP}
          finalFocus={opener}
        >
          <DrawerTitle className="sr-only">Query</DrawerTitle>
          {view === undefined ? null : view.menu === "list" ? (
            <SheetList
              className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 *:shrink-0"
              entry={entry}
              hasList={isPhone}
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
                hasList={isPhone}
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
          {keepsPage ? null : (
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

/**
 * Whether what would close the sheet is not its own: an Escape in the page, a
 * press on the bar, whose buttons turn the sheet themselves, or the focus moving.
 */
function isElsewhere(
  { event, reason }: DrawerRootChangeEventDetails,
  bar: HTMLElement | null,
): boolean {
  const { target } = event;

  if (reason === "focus-out") return true;
  if (!(target instanceof Element)) return false;

  return reason === "escape-key"
    ? target.closest('[role="dialog"]') === null
    : reason === "outside-press" && bar?.contains(target) === true;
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
