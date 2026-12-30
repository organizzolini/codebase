import { Button } from "../../../../../../../../ui/button";
import { PickedCount } from "../../../../../attribute-menu/components/attribute-row/components/picked-count/picked-count";
import { useAttributeRows } from "../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import { useAttributePaths } from "../../../../../attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths";

import { AttributeSection } from "./components/attribute-section/attribute-section";

import type { SheetListing } from "../../../../query-sheet.types";
import type { ReactNode } from "react";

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
  const { listPaths } = useAttributePaths();
  const { toRows } = useAttributeRows();
  const roots = toRows(view, listPaths(view, []), []);

  // 🪝 Hooks

  // 🏗 Setup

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
            <PickedCount beneath={beneath} />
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
