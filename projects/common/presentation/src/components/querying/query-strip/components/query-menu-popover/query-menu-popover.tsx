import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../ui/popover";
import { QueryMenuTree } from "../../../query-menu-tree/query-menu-tree";

import type { QueryMenuModel } from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The button that opens a menu, the menu, and whether a pick closes it. */
export interface QueryMenuPopoverProperties {
  closeOnPick: boolean;
  menu: QueryMenuModel;
  title: string;
  trigger: ReactElement;
}

// 🧩 Component

/**
 * Renders a trigger that opens a tree in a popover.
 */
export function QueryMenuPopover(
  properties: Readonly<QueryMenuPopoverProperties>,
): ReactNode {
  const { closeOnPick, menu, title, trigger } = properties;

  // 🪝 Hooks
  const [open, setOpen] = useState(false);

  // 🏗 Setup

  // 💪 Handlers
  const handleValueChange = (next: string[]): void => {
    menu.onValueChange(next);

    if (closeOnPick) {
      setOpen(false);
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Popover
      onOpenChange={setOpen}
      open={open}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="start"
        aria-label={`${title} menu`}
        className="w-[min(32rem,calc(100vw-2rem))] max-w-none p-0"
      >
        <QueryMenuTree
          {...menu}
          label={`Search ${title}`}
          onValueChange={handleValueChange}
        />
      </PopoverContent>
    </Popover>
  );
}
