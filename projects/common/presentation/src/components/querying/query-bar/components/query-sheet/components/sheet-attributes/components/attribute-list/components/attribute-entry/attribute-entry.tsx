import { AttributeRow } from "../../../../../../../attribute-menu/components/attribute-row/attribute-row";
import { AttributeValues } from "../attribute-values/attribute-values";
import { SheetRow } from "../sheet-row/sheet-row";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { SheetListing } from "../../../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** An attribute's row, and what opens and ticks it. */
export interface AttributeEntryProperties extends SheetListing {
  className?: string | undefined;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders an attribute's row and, once open, its values or inputs beneath.
 */
export function AttributeEntry(
  properties: Readonly<AttributeEntryProperties>,
): ReactNode {
  const { className, row, ...listing } = properties;
  const { actions, onToggle, opened, toIcon, view } = listing;
  const { attribute, isDisabled, path } = row;
  const key = path.join("-");
  // In Filter even a disabled attribute reads as one that would open.
  const opens = view.strip === "filter" || row.isExpanded !== undefined;
  const isOpen = opens && opened.has(key) && !isDisabled;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-path={key}
      data-testid="attribute-entry"
      onKeyDown={(event) => {
        // What is open shuts before the sheet does.
        if (event.key === "Escape" && isOpen) {
          event.stopPropagation();
          onToggle(path, attribute.slug);
          event.currentTarget
            .querySelector<HTMLElement>("[data-target]")
            ?.focus();
        }
      }}
      role="presentation"
    >
      <AttributeRow
        row={row}
        view={view}
      >
        {(limited) => (
          <SheetRow
            icon={toIcon?.(limited.attribute)}
            isOpen={isOpen}
            kind={opens ? "open" : "pick"}
            onOpen={() => {
              onToggle(path, attribute.slug);
            }}
            onTick={() => {
              actions.onTick(limited);
            }}
            row={limited}
          />
        )}
      </AttributeRow>
      {isOpen ? (
        <AttributeValues
          {...listing}
          row={row}
        />
      ) : null}
    </div>
  );
}
