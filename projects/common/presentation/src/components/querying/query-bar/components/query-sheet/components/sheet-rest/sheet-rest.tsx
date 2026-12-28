import { ChevronLeft } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

import { Button } from "../../../../../../ui/button";

import type { QuerySheetEntry } from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The entries, which is drawn, and what a press tells. */
export interface SheetRestProperties {
  className?: string | undefined;
  entries: readonly QuerySheetEntry[];
  /** The label of the entry drawn; none lists them all. */
  entry: string | undefined;
  onEntry: (label?: string) => void;
}

// 🧩 Component

/**
 * Renders the rest of a query's options as a list, or the one picked from it.
 */
export function SheetRest(
  properties: Readonly<SheetRestProperties>,
): ReactNode {
  const { className = "flex flex-col", entries, entry } = properties;
  const { onEntry } = properties;
  const picked = entries.find(({ label }) => label === entry);

  // 🪝 Hooks
  const list = useReference<HTMLDivElement>(null);
  /** The entry just left, or entered, so that the focus follows. */
  const last = useReference(entry);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const left = last.current;

    if (left === entry) return;

    last.current = entry;
    // The press took its own button away.
    list.current
      ?.querySelector<HTMLElement>(
        `[data-entry="${CSS.escape(entry === undefined ? (left ?? "") : "")}"]`,
      )
      ?.focus();
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={list}
      className={className}
      data-testid="sheet-rest"
      onKeyDown={(event) => {
        // The list is one step out, so it comes before closing.
        if (event.key === "Escape" && picked !== undefined) {
          event.stopPropagation();
          onEntry();
        }
      }}
      role="presentation"
    >
      {picked === undefined ? (
        entries.map(({ icon: Icon, label, value }) => (
          <Button
            key={label}
            className="h-auto min-h-11 justify-between gap-3 py-2 whitespace-normal"
            data-entry={label}
            onClick={() => {
              onEntry(label);
            }}
            variant="ghost"
          >
            <span className="flex min-w-0 items-center gap-2 break-words">
              {Icon ? <Icon aria-hidden="true" /> : null}
              {label}
            </span>
            <span className="text-muted-foreground min-w-0 text-right text-sm break-words">
              {value}
            </span>
          </Button>
        ))
      ) : (
        <>
          <Button
            className="min-h-11 self-start"
            data-entry=""
            onClick={() => {
              onEntry();
            }}
            variant="ghost"
          >
            <ChevronLeft aria-hidden="true" />
            All options
          </Button>
          {picked.render()}
        </>
      )}
    </div>
  );
}
