import { AttributeRow } from "../../../../../../../attribute-menu/components/attribute-row/attribute-row";

import { useAttributePaths } from "../../../../../../../attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths";
import { AttributeEntry } from "../attribute-entry/attribute-entry";
import { SheetRow } from "../sheet-row/sheet-row";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { SheetListing } from "../../../../../../query-sheet.types";
import type { ReactNode } from "react";
import { useAttributeRows } from "../../../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows";

// 🔖 Type

/** A root's row, and what its attributes share. */
export interface AttributeSectionProperties extends SheetListing {
  className?: string | undefined;
  root: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders a root's heading, with its box, then its attributes.
 */
export function AttributeSection(
  properties: Readonly<AttributeSectionProperties>,
): ReactNode {
  const { className, root, ...listing } = properties;
  const { actions, toIcon, view } = listing;

  // 🪝 Hooks
  const { toRows } = useAttributeRows();
  const { listPaths } = useAttributePaths();

  // 🏗 Setup
  const attributes = toRows(view, listPaths(view, root.path), []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section
      className={className}
      data-path={root.path.join("-")}
      data-testid="attribute-section"
    >
      <div className="text-muted-foreground mt-2 flex min-h-11 items-center text-sm font-medium">
        <AttributeRow
          row={root}
          view={view}
        >
          {(row) => (
            <SheetRow
              icon={toIcon?.(row.attribute)}
              kind="heading"
              onTick={() => {
                actions.onTick(row);
              }}
              row={row}
            />
          )}
        </AttributeRow>
      </div>
      {attributes.map((row) => (
        <AttributeEntry
          key={row.path.join("-")}
          {...listing}
          row={row}
        />
      ))}
    </section>
  );
}
