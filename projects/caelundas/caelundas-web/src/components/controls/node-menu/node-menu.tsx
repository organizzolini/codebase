import { EllipsisVertical } from "lucide-react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@codebase/presentation";

import { keepPress } from "../branch-split-button/branch-split-button.utilities";

import { NODE_RELATIONS } from "./node-menu.constants";
import { toNodeMenuLabel } from "./node-menu.utilities";

import type { NodeRelation } from "./node-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The tag, and what the menu does with the tags it takes. */
export interface NodeMenuProperties {
  className?: string;
  /**
   * Draws nothing, for a tag with none beneath it.
   */
  hidden?: boolean;
  /**
   * The tag's name, for the button's label.
   */
  name: string;
  onSelect: (relation: NodeRelation) => void;
  /**
   * What the menu does with the tags it takes: Group, Sort or Filter.
   */
  verb: string;
}

// 🧩 Component

/**
 * Renders an ellipsis button at a tag's right, opening a menu to group, sort or filter by its children, descendants or leaves.
 */
export function NodeMenu(properties: Readonly<NodeMenuProperties>): ReactNode {
  const {
    className = "contents",
    hidden = false,
    name,
    onSelect,
    verb,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (hidden) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="node-menu"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`${verb} by tags beneath ${name}`}
              className="text-muted-foreground size-5 shrink-0"
              onClick={keepPress}
              size="icon-xs"
              tabIndex={-1}
              variant="ghost"
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {NODE_RELATIONS.map(({ Icon, relation }) => (
            <DropdownMenuItem
              key={relation}
              onClick={() => {
                onSelect(relation);
              }}
            >
              <Icon aria-hidden="true" />
              {toNodeMenuLabel(verb, relation)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
