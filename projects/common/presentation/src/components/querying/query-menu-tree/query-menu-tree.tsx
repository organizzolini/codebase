import { Search } from "lucide-react";
import { useState } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../ui/input-group";

import { QueryOption } from "./components/query-option/query-option";
import {
  countPicked,
  listLeaves,
  listRows,
  toggleValue,
} from "./query-menu-tree.utilities";

import type { QueryMenuNode, QueryMenuRow } from "./query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The items, how they are picked, and what a pick changes. */
export interface QueryMenuTreeProperties {
  className?: string;
  items: readonly QueryMenuNode[];
  /**
   * What the search box is named by, for a screen reader.
   */
  label?: string;
  /**
   * Whether several leaves can be picked, else one.
   */
  multiple: boolean;
  /**
   * Called with a lazy branch's value as it first opens.
   */
  onExpand?: ((value: string) => void) | undefined;
  onValueChange: (value: string[]) => void;
  value: readonly string[];
}

// 🧩 Component

/**
 * Renders a searchable tree of options: a press picks a leaf, or opens a branch.
 */
export function QueryMenuTree(
  properties: Readonly<QueryMenuTreeProperties>,
): ReactNode {
  const {
    className = "flex min-w-0 flex-col",
    items,
    label = "Search",
    multiple,
    onExpand,
    onValueChange,
    value,
  } = properties;

  // 🪝 Hooks
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<readonly string[]>([]);

  // 🏗 Setup
  const rows = listRows(items, { open, query });

  // 💪 Handlers
  const handlePress = (row: QueryMenuRow): void => {
    if (row.isBranch) {
      if (!row.isExpanded && row.node.lazy === true) {
        onExpand?.(row.node.value);
      }

      setOpen((previous) => toggleValue(previous, row.node.value));
    } else {
      onValueChange(
        multiple ? toggleValue(value, row.node.value) : [row.node.value],
      );
    }
  };
  const toCounts = (node: QueryMenuNode): string | undefined => {
    const picked = countPicked(node, value);

    return picked === 0 || !multiple
      ? undefined
      : `${picked}/${listLeaves(node).length}`;
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-tree"
    >
      <div className="p-1">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={label}
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="Search…"
            value={query}
          />
        </InputGroup>
      </div>
      <div
        aria-multiselectable={multiple}
        className="max-h-[min(40rem,75vh)] overflow-y-auto p-1"
        role="tree"
      >
        {rows.length === 0 ? (
          <p className="text-muted-foreground px-2 py-1.5 text-sm">
            No results
          </p>
        ) : null}
        {rows.map((row) => (
          <QueryOption
            key={row.node.value}
            counts={row.isBranch ? toCounts(row.node) : undefined}
            isPicked={value.includes(row.node.value)}
            isRadio={!multiple}
            onPress={() => {
              handlePress(row);
            }}
            row={row}
          />
        ))}
      </div>
    </div>
  );
}
