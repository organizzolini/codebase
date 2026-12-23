import type { QueryMenuNode } from "../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The row's node, its count, and what sits beneath its name. */
export interface QueryOptionContentProperties {
  children?: ReactNode;
  className?: string | undefined;
  counts?: string | undefined;
  labelId: string;
  node: QueryMenuNode;
}

// 🧩 Component

/**
 * Renders a row's icon, name and note, then its trailing text or count.
 */
export function QueryOptionContent(
  properties: Readonly<QueryOptionContentProperties>,
): ReactNode {
  const {
    children,
    className = "contents",
    counts,
    labelId,
    node,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-content"
    >
      {node.icon === undefined ? null : (
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center [&_svg]:size-4"
        >
          {node.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className="min-w-0 truncate"
          id={labelId}
        >
          {node.label}
        </span>
        {node.note === undefined ? null : (
          <span
            className="text-muted-foreground truncate text-xs"
            data-testid="query-option-note"
          >
            {node.note}
          </span>
        )}
        {children}
      </span>
      {toTrailing(node.trailing, counts)}
    </div>
  );
}

// 🔏 Private Functions

/** A row's trailing text, else its picked count. */
function toTrailing(
  trailing: string | undefined,
  counts: string | undefined,
): ReactNode {
  if (trailing !== undefined) {
    return (
      <span
        className="text-muted-foreground shrink-0 text-xs"
        data-testid="query-option-trailing"
      >
        {trailing}
      </span>
    );
  }

  return counts === undefined ? null : (
    <span
      className="bg-muted text-muted-foreground rounded px-1 text-xs tabular-nums"
      data-testid="query-option-counts"
    >
      {counts}
    </span>
  );
}
