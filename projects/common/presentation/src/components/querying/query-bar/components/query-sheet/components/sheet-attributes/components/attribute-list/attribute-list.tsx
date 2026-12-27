import { Button } from "../../../../../../../../ui/button";

import { useAttributePaths } from "../../../../../attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths";

import { AttributeSection } from "./components/attribute-section/attribute-section";

import type { SheetListing } from "../../../../query-sheet.types";
import type { ReactNode } from "react";
import { useAttributeRows } from "../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows";

// 🔖 Type

/** What is listed and open, and where a shortcut goes. */
export interface AttributeListProperties extends SheetListing {
  className?: string | undefined;
  onGo: (path: readonly string[]) => void;
}

// 🧩 Component

/**
 * Renders shortcuts to each root, then every attribute under its root's heading; in Filter one opens its values or inputs in place.
 */
export function AttributeList(
  properties: Readonly<AttributeListProperties>,
): ReactNode {
  const { className = "flex flex-col", onGo, view, ...rest } = properties;

  // 🪝 Hooks
  const { toRows } = useAttributeRows();
  const { listPaths } = useAttributePaths();

  // 🏗 Setup
  const roots = toRows(view, listPaths(view, []), []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-list"
    >
      <div
        aria-label="Shortcuts"
        className="bg-popover sticky top-0 z-10 flex gap-2 overflow-x-auto py-1"
        role="group"
      >
        {roots.map(({ attribute, beneath, path }) => (
          <Button
            key={attribute.slug}
            aria-label={`Go to ${attribute.name}`}
            className="min-h-11 shrink-0"
            onClick={() => {
              onGo(path);
            }}
            variant="outline"
          >
            {attribute.name}
            {beneath === undefined ? null : (
              <span className="text-muted-foreground text-xs">{beneath}</span>
            )}
          </Button>
        ))}
      </div>
      {roots.map((root) => (
        <AttributeSection
          key={root.attribute.slug}
          {...rest}
          root={root}
          view={view}
        />
      ))}
    </div>
  );
}
