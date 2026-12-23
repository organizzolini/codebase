import { cn } from "cn";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../ui/popover";
import { QueryMenuTree } from "../../../query-menu-tree/query-menu-tree";
import { useStripMenu } from "../../hooks/use-strip-menu/use-strip-menu";

import type {
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A menu or panel, its button, and whether a pick closes it. */
export interface QueryMenuPopoverProperties {
  className?: string | undefined;
  closeOnPick: NonNullable<QueryFacetSegmentModel["closeOnPick"]>;
  menu?: QueryMenuModel | undefined;
  onOpen?: (() => void) | undefined;
  /**
   * Drawn in place of the menu; it may close the popover.
   */
  panel?: ((close: () => void) => ReactNode) | undefined;
  title: string;
  trigger: ReactElement;
}

// 🧩 Component

/**
 * Renders a trigger that opens a tree, or a panel, in a popover.
 */
export function QueryMenuPopover(
  properties: Readonly<QueryMenuPopoverProperties>,
): ReactNode {
  const { className, closeOnPick, menu, onOpen, panel, title, trigger } =
    properties;

  // 🪝 Hooks
  const { onOpenChange, open } = useStripMenu();

  // 🏗 Setup

  // 💪 Handlers
  const close = (): void => {
    onOpenChange(false);
  };
  const handleValueChange = (next: string[]): void => {
    menu?.onValueChange(next);

    if (typeof closeOnPick === "function" ? closeOnPick(next) : closeOnPick) {
      close();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Popover
      onOpenChange={(next) => {
        if (next) {
          onOpen?.();
        }

        onOpenChange(next);
      }}
      open={open}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="start"
        aria-label={`${title} menu`}
        className={cn(
          "max-h-(--available-height) w-[min(32rem,calc(100vw-2rem))] max-w-none overflow-y-auto p-0",
          className,
        )}
      >
        {panel?.(close)}
        {panel === undefined && menu !== undefined ? (
          <QueryMenuTree
            {...menu}
            label={`Search ${title}`}
            onValueChange={handleValueChange}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
