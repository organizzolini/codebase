import { useRef as useReference } from "react";

import { Button } from "../../../../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
} from "../../../../ui/drawer";
import { useAttributeIndex } from "../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { toAttributePicker } from "../attribute-query-strip/or-facet.prototype";
import { useFacetEdits } from "../facet-actions/hooks/use-facet-edits/use-facet-edits";

import { SheetAttributes } from "./components/sheet-attributes/sheet-attributes";
import { SheetBar } from "./components/sheet-bar/sheet-bar";
import { SheetButtons } from "./components/sheet-buttons/sheet-buttons";
import { SheetRest } from "./components/sheet-rest/sheet-rest";
import { usePickedCount } from "./hooks/use-picked-count/use-picked-count";
import { useSheetView } from "./hooks/use-sheet-view/use-sheet-view";

import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  QuerySheetEntry,
  QuerySheetView,
} from "./query-sheet.types";
import type { DrawerRootChangeEventDetails } from "@base-ui/react/drawer";
import type { ReactNode } from "react";

// 🔐 Private Constants

const POPUPS = {
  bottom:
    "data-[swipe-axis=y]:[--drawer-content-height:90dvh] data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-1rem)]",
  side: "data-[swipe-axis=x]:[--drawer-content-width:min(25rem,100vw)] data-[swipe-axis=x]:sm:[--drawer-content-width:25rem]",
};

// 🔖 Type

/** Where the bar and sheet sit, what they edit, and the rest. */
export interface QuerySheetProperties extends QuerySheetBinding {
  className?: string | undefined;
  /** The words of the button that closes the sheet, such as a count of results. */
  closeLabel?: ReactNode;
  /** The rest, listed behind the fourth button; none draws no button. */
  entries?: readonly QuerySheetEntry[] | undefined;
  /** The buttons drawn; all three without it. */
  strips?: readonly AttributeStrip[] | undefined;
  /** A phone's bar below a sheet, or buttons beside a drawer the page is used past. */
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders Group, Filter, Sort and the rest as buttons that open a sheet.
 */
export function QuerySheet(
  properties: Readonly<QuerySheetProperties>,
): ReactNode {
  const {
    className = "",
    closeLabel = "Close",
    entries = [],
    strips,
    variant,
    ...binding
  } = properties;
  const { onChange, query } = binding;

  // 🪝 Hooks
  const { countPicked } = usePickedCount();
  const { tidyFilters } = useFacetEdits();
  const { indexAttributes } = useAttributeIndex();
  const { either, setView, view } = useSheetView(query);
  /** The button the sheet hands the focus back to. */
  const opener = useReference<HTMLElement | null>(null);

  // 🏗 Setup
  const shared = { counts: countPicked(query), strips };
  const isBottom = variant === "bottom";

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
        {...shared}
        entries={entries}
        held={view?.menu}
        onPick={(menu, button) => {
          opener.current = button;
          if (view?.menu === menu) turnTo();
          else turnTo({ menu });
        }}
        variant={variant}
      />
      <Drawer
        disablePointerDismissal={!isBottom}
        modal={isBottom}
        onOpenChange={(isOpen, details) => {
          // The page beside a drawer keeps its own Escape.
          if (isOpen || (!isBottom && isPageEscape(details))) return;

          turnTo();
        }}
        open={view !== undefined}
        swipeDirection={isBottom ? "down" : "right"}
      >
        <DrawerContent
          className={POPUPS[variant]}
          finalFocus={opener}
        >
          <DrawerTitle className="sr-only">Query</DrawerTitle>
          {view === undefined ? null : view.menu === "rest" ? (
            <SheetRest
              className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 *:shrink-0"
              entries={entries}
              entry={view.entry}
              onEntry={(entry) => {
                setView({ entry, menu: "rest" });
              }}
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
              <SheetButtons
                className="bg-muted/50 m-2 grid shrink-0 grid-cols-3 gap-1 rounded-lg border p-1"
                {...shared}
                current={view.menu}
                onPick={(menu) => {
                  turnTo({ menu });
                }}
                isTabs
              />
              {view.isPicking === true && either !== undefined ? (
                <>
                  <div className="flex items-center gap-2 px-3 text-sm">
                    <strong className="text-primary">
                      Match any of these attributes
                    </strong>
                    <Button
                      className="ms-auto min-h-11"
                      onClick={() => {
                        turnTo({ menu: "filter" });
                      }}
                      variant="outline"
                    >
                      All filters
                    </Button>
                  </div>
                  <SheetAttributes
                    key="picking"
                    {...binding}
                    className="flex min-h-0 flex-1 flex-col [&_[data-place]]:hidden [&_[data-testid=picked-list]]:hidden"
                    date={undefined}
                    hint={undefined}
                    limits={undefined}
                    locked={undefined}
                    {...toAttributePicker(
                      {
                        either,
                        index: indexAttributes(binding.attributes),
                        onChange,
                        query,
                      },
                      binding.attributes,
                    )}
                    onScope={() => {
                      turnTo({ menu: "filter" });
                    }}
                    placeholder="Attributes…"
                    strip="group"
                  />
                </>
              ) : (
                <SheetAttributes
                  key={view.menu}
                  {...binding}
                  either={either}
                  onScope={(next, isPicking) => {
                    turnTo({ either: next, isPicking, menu: "filter" });
                  }}
                  strip={view.menu}
                />
              )}
            </div>
          )}
          <SheetFooter
            label={closeLabel}
            onClose={() => {
              turnTo();
            }}
          />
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
