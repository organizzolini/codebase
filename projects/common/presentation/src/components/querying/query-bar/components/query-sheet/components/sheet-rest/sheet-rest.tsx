import { X } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

import { Button } from "../../../../../../ui/button";
import { SheetBack } from "../sheet-back/sheet-back";

import type {
  QuerySheetEntry,
  QuerySheetRow,
  QuerySheetView,
} from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Every strip, the entry drawn, and what a press tells. */
export interface SheetRestProperties {
  className?: string | undefined;
  /** The entry drawn; none lists every strip. */
  entry: QuerySheetEntry | undefined;
  /** The row just left, which takes the focus. */
  left?: string | undefined;
  /** Closes the sheet, from beside an entry that keeps the page in use. */
  onClose: () => void;
  onView: (view: QuerySheetView) => void;
  rows: readonly QuerySheetRow[];
}

// 🧩 Component

/**
 * Renders every strip as a list, or the entry picked from it.
 */
export function SheetRest(
  properties: Readonly<SheetRestProperties>,
): ReactNode {
  const { className = "flex flex-col", entry, left, onClose } = properties;
  const { onView, rows } = properties;

  // 🪝 Hooks
  const list = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const isListed = entry === undefined;

  // 💪 Handlers
  const goBack = (): void => {
    onView({ left: entry?.label, menu: "rest" });
  };

  // ♻️ Lifecycle
  useEffect(() => {
    if (!isListed || left === undefined) return;

    list.current
      ?.querySelector<HTMLElement>(`[data-entry="${CSS.escape(left)}"]`)
      ?.focus();
  }, [isListed, left, list]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={list}
      className={className}
      data-testid="sheet-rest"
      onKeyDown={(event) => {
        // The list is one step out, so it comes before closing.
        if (event.key === "Escape" && !isListed) {
          event.stopPropagation();
          goBack();
        }
      }}
      role="presentation"
    >
      {isListed ? (
        rows.map((row) => (
          <RestRow
            key={row.name}
            onView={onView}
            row={row}
          />
        ))
      ) : (
        <>
          <div className="flex items-center justify-between">
            <SheetBack
              className="min-h-11"
              onBack={goBack}
            />
            {entry.keepsPage ? (
              <Button
                aria-label="Close"
                className="min-h-11 min-w-11"
                onClick={onClose}
                variant="ghost"
              >
                <X aria-hidden="true" />
              </Button>
            ) : null}
          </div>
          {entry.render()}
        </>
      )}
    </div>
  );
}

// 🔏 Private Functions

/** One strip's name and setting. */
function RestRow({
  onView,
  row: { icon: Icon, name, value, view },
}: Readonly<{
  onView: SheetRestProperties["onView"];
  row: QuerySheetRow;
}>): ReactNode {
  return (
    <Button
      className="h-auto min-h-11 justify-between gap-3 py-2 whitespace-normal"
      data-entry={name}
      onClick={() => {
        onView(view);
      }}
      variant="ghost"
    >
      <span className="flex min-w-0 items-center gap-2 break-words">
        {Icon ? <Icon aria-hidden="true" /> : null}
        {name}
      </span>
      <span className="text-muted-foreground min-w-0 text-right text-sm break-words">
        {value}
      </span>
    </Button>
  );
}
