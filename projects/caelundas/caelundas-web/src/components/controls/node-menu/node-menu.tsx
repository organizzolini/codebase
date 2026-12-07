import { EllipsisVertical } from "lucide-react";
import { useRef as useReference, useState } from "react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@codebase/presentation";

import { useNodeMenu } from "../../../hooks/controls/use-node-menu/use-node-menu";
import { StateBox } from "../state-box/state-box";

import { NODE_RELATIONS } from "./node-menu.constants";

import type { NodeRelation, NodeState } from "./node-menu.types";
import type { MouseEvent, ReactNode } from "react";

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
   * How many of each item's tags are picked, drawn as its box; all unchecked when absent.
   */
  states?: Readonly<Record<NodeRelation, NodeState>> | undefined;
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
    states,
    verb,
  } = properties;

  // 🪝 Hooks
  const { keepPress, toAriaChecked, toNodeMenuLabel } = useNodeMenu();
  const [open, setOpen] = useState(false);
  const sawMouseDown = useReference(false);

  // 🏗 Setup

  // 💪 Handlers
  // The list's row cancels every pointer-down inside it, so a browser sends no mouse-down, which is what opens the menu: the click opens it then.
  const handleClick = (event: MouseEvent): void => {
    keepPress(event);

    if (sawMouseDown.current) {
      sawMouseDown.current = false;
    } else {
      setOpen((previous) => !previous);
    }
  };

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
      <DropdownMenu
        onOpenChange={setOpen}
        open={open}
      >
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`${verb} by tags beneath ${name}`}
              className="text-muted-foreground size-5 shrink-0"
              onClick={handleClick}
              onMouseDown={(event) => {
                sawMouseDown.current = true;
                keepPress(event);
              }}
              onMouseUp={keepPress}
              onPointerDown={keepPress}
              onPointerUp={keepPress}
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
          onClick={keepPress}
          onKeyDown={keepPress}
          onMouseDown={keepPress}
          onMouseUp={keepPress}
          onPointerDown={keepPress}
          onPointerUp={keepPress}
        >
          {NODE_RELATIONS.map(({ Icon, indented, relation }) => {
            const state = states?.[relation] ?? "unchecked";

            return (
              <DropdownMenuItem
                key={relation}
                aria-checked={toAriaChecked(state)}
                className={indented ? "ms-6" : ""}
                onClick={() => {
                  onSelect(relation);
                }}
                role="menuitemcheckbox"
              >
                <StateBox state={state} />
                <Icon aria-hidden="true" />
                {toNodeMenuLabel(verb, relation)}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
