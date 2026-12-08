import { useRef as useReference, useState } from "react";

import { DropdownMenu, DropdownMenuTrigger } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../../../../../../hooks/controls/use-node-menu/use-node-menu";
import { NODE_RELATIONS } from "../../../../../../../../../../../../controls/node-menu/node-menu.constants";

import { QueryOptionEllipsisButton } from "./components/query-option-ellipsis-button/query-option-ellipsis-button";
import { QueryOptionEllipsisMenu } from "./components/query-option-ellipsis-menu/query-option-ellipsis-menu";
import { QueryOptionEllipsisOption } from "./components/query-option-ellipsis-option/query-option-ellipsis-option";

import type { QueryMenuRowModel } from "../../../../../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** The tag, what the menu does with its tags, and what picking an item does. */
export interface QueryOptionEllipsisProperties {
  className?: string;
  /**
   * The picks of each item and what choosing one does; nothing is drawn when absent.
   */
  ellipsis: QueryMenuRowModel["ellipsis"];
  /**
   * The tag's name, for the button's label.
   */
  name: string;
  /**
   * What the menu does with the tags it takes: Group, Sort, Select or Filter; nothing is drawn when absent.
   */
  verb: string | undefined;
}

// 🧩 Component

/**
 * Renders the ellipsis at a branch row's right, opening a menu to act on its children, descendants or leaves.
 */
export function QueryOptionEllipsis(
  properties: Readonly<QueryOptionEllipsisProperties>,
): ReactNode {
  const { className = "contents", ellipsis, name, verb } = properties;

  // 🪝 Hooks
  const { keepPress } = useNodeMenu();
  const [open, setOpen] = useState(false);
  const sawMouseDown = useReference(false);

  // 🏗 Setup

  // 💪 Handlers
  // The row cancels every pointer-down inside it, so a browser may send no mouse-down, which is what opens a menu: the click opens it then.
  const handleClick = (event: MouseEvent): void => {
    keepPress(event);

    if (sawMouseDown.current) {
      sawMouseDown.current = false;
    } else {
      setOpen((previous) => !previous);
    }
  };
  const handleMouseDown = (event: MouseEvent): void => {
    sawMouseDown.current = true;
    keepPress(event);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (ellipsis === undefined || verb === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-ellipsis"
    >
      <DropdownMenu
        onOpenChange={setOpen}
        open={open}
      >
        <DropdownMenuTrigger
          render={
            <QueryOptionEllipsisButton
              name={name}
              onClick={handleClick}
              onMouseDown={handleMouseDown}
              verb={verb}
            />
          }
        />
        <QueryOptionEllipsisMenu>
          {NODE_RELATIONS.map(({ relation }) => (
            <QueryOptionEllipsisOption
              key={relation}
              onSelect={ellipsis.onSelect}
              relation={relation}
              state={ellipsis.states[relation]}
              verb={verb}
            />
          ))}
        </QueryOptionEllipsisMenu>
      </DropdownMenu>
    </div>
  );
}
