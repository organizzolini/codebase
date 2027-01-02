import { cn } from "cn";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../ui/popover";
import { QueryMenuTree } from "../../../query-menu-tree/query-menu-tree";
import { useStripMenu } from "../../hooks/use-strip-menu/use-strip-menu";
import { StripMenuContext } from "../../hooks/use-strip-menu/use-strip-menu.constants";

import type { QueryMenuModel } from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A menu or panel, its button, and whether a pick closes it. */
export interface QueryMenuPopoverProperties {
  className?: string | undefined;
  closeOnPick: boolean;
  /** Opens it in place of its own state, told through `onOpenChange`. */
  isOpen?: boolean | undefined;
  menu?: QueryMenuModel | undefined;
  onOpen?: (() => void) | undefined;
  onOpenChange?: ((isOpen: boolean) => void) | undefined;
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
  const own = useStripMenu();

  // 🏗 Setup
  const open = properties.isOpen ?? own.open;
  const onOpenChange = properties.onOpenChange ?? own.onOpenChange;

  // 💪 Handlers
  const close = (): void => {
    onOpenChange(false);
  };
  const handleValueChange = (next: string[]): void => {
    menu?.onValueChange(next);

    if (closeOnPick) {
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
          // The attribute menu is as wide as the columns it draws.
          "has-data-[slot=attribute-menu]:w-fit has-data-[slot=attribute-menu]:max-w-[min(49rem,calc(100vw-2rem))]",
          // So is a menu in columns, though never narrower than one without.
          "has-data-[slot=menu-column]:w-fit has-data-[slot=menu-column]:max-w-[min(49rem,calc(100vw-2rem))] has-data-[slot=menu-column]:min-w-[min(32rem,calc(100vw-2rem))]",
          className,
        )}
      >
        {panel === undefined ? null : (
          // A panel's own menus must not close the one they are drawn in.
          <StripMenuContext value={undefined}>{panel(close)}</StripMenuContext>
        )}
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
