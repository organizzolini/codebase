import { useAttributeRows } from "../attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import { AttributeTree } from "../attribute-tree/attribute-tree";

import type {
  Attribute,
  AttributeRowActions,
  AttributeView,
} from "../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The matches, what they do, and which the search box points to. */
export interface AttributeResultsProperties {
  actions: AttributeRowActions;
  className?: string | undefined;
  highlighted?: number | undefined;
  /** Starts each row's id. */
  id: string;
  paths: readonly { path: readonly string[]; trail: string }[];
  renderRowEnd?:
    | ((attribute: Attribute, tabIndex: number) => ReactNode)
    | undefined;
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
  view: AttributeView;
}

// 🧩 Component

/**
 * Renders a search's matches, each with its path, or that there are none.
 */
export function AttributeResults(
  properties: Readonly<AttributeResultsProperties>,
): ReactNode {
  const {
    className = "relative max-h-96 w-80 max-w-full overflow-y-auto",
    paths,
    view,
  } = properties;

  // 🪝 Hooks
  const { toRows } = useAttributeRows();

  // 🏗 Setup
  const rows = toRows(view, paths, []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-results"
    >
      <AttributeTree
        actions={properties.actions}
        highlighted={properties.highlighted}
        id={properties.id}
        label="Search results"
        renderRowEnd={properties.renderRowEnd}
        rows={rows}
        toIcon={properties.toIcon}
        view={view}
      />
      {rows.length === 0 && view.isLoading !== true ? (
        <p className="text-muted-foreground px-3 py-1.5 text-sm">
          No attributes match.
        </p>
      ) : null}
    </div>
  );
}
