import { CornerDownRight, EllipsisVertical, Leaf, Network } from "lucide-react";
import { useRef as useReference } from "react";

import { Button } from "../../../../../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../../ui/dropdown-menu";

import { QueryOptionBox } from "../query-option-box/query-option-box";

import type {
  QueryMenuEllipsis,
  QueryMenuNode,
} from "../../../../query-menu-tree.types";
import type { ReactNode } from "react";
import { useMenuValues } from "../../../../hooks/use-menu-values/use-menu-values";

// 🔐 Private Constants

const RELATION_ITEMS = [
  { Icon: Network, indent: "", relation: "descendants" },
  { Icon: CornerDownRight, indent: "ms-6", relation: "children" },
  { Icon: Leaf, indent: "ms-6", relation: "leaves" },
] as const;

// 🔖 Type

/** The branch, what its menu edits, and whether it is open. */
export interface QueryOptionEllipsisProperties {
  className?: string | undefined;
  ellipsis: QueryMenuEllipsis;
  node: QueryMenuNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

// 🧩 Component

/**
 * Renders a branch's ellipsis button and its menu, taking its descendants, children or leaves.
 */
export function QueryOptionEllipsis(
  properties: Readonly<QueryOptionEllipsisProperties>,
): ReactNode {
  const {
    className = "contents",
    ellipsis,
    node,
    onOpenChange,
    open,
  } = properties;

  // 🪝 Hooks
  const { listRelations, toggleAll, toPickState } = useMenuValues();
  const wrapper = useReference<HTMLDivElement>(null);
  // Set by a press that has had no mouse-down, as some touches send none.
  const missedMouseDown = useReference(false);

  // 🏗 Setup
  const relations = listRelations(node);
  const items: ((typeof RELATION_ITEMS)[number] & {
    checked: "mixed" | boolean;
    next: string[] | undefined;
  })[] = [];

  for (const item of RELATION_ITEMS) {
    const values = relations[item.relation];

    items.push({
      ...item,
      checked: toPickState(values, ellipsis.picked),
      next: toggleAll(ellipsis.picked, values, ellipsis.limit),
    });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={wrapper}
      className={className}
      data-testid="query-option-ellipsis"
    >
      <DropdownMenu
        onOpenChange={onOpenChange}
        open={open}
      >
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`${node.label} options`}
              className="text-muted-foreground relative size-5 shrink-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
              onClick={(event) => {
                // The row would open, close or pick.
                event.stopPropagation();

                // The menu opens on mouse-down, so without one the click does.
                if (missedMouseDown.current) {
                  missedMouseDown.current = false;
                  onOpenChange(!open);
                }
              }}
              onMouseDown={() => {
                missedMouseDown.current = false;
              }}
              onPointerDown={() => {
                missedMouseDown.current = true;
              }}
              size="icon-xs"
              tabIndex={-1}
              variant="ghost"
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent
          align="end"
          className="min-w-max"
          finalFocus={() =>
            wrapper.current?.closest<HTMLElement>('[role="treeitem"]')
          }
        >
          {items.map(({ checked, Icon, indent, next, relation }) => {
            return (
              <DropdownMenuItem
                key={relation}
                aria-checked={checked}
                className={indent}
                disabled={next === undefined}
                onClick={() => {
                  if (next !== undefined) {
                    ellipsis.onValueChange(next);
                  }
                }}
                role="menuitemcheckbox"
              >
                <QueryOptionBox checked={checked} />
                <Icon aria-hidden="true" />
                {`${ellipsis.verb} by ${relation}`}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
