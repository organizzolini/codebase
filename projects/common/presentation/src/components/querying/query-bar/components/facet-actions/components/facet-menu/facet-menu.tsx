import { cn } from "cn";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../../ui/dropdown-menu";
import { useStripMenu } from "../../../../../query-strip/hooks/use-strip-menu/use-strip-menu";

import type { LucideIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** One row of the menu; with no handler it is disabled. */
export interface FacetMenuItem {
  icon: LucideIcon;
  label: string;
  onSelect: (() => void) | undefined;
}

/** The button that opens the menu, and its rows. */
export interface FacetMenuProperties {
  /** Added to the menu. */
  className?: string | undefined;
  /** In a sheet, rows are tall enough for a finger. */
  isSheet?: boolean | undefined;
  /** An undefined one is left out. */
  items: readonly (FacetMenuItem | undefined)[];
  /** The button that opens the menu, such as the facet's name. */
  trigger: ReactElement;
}

// 🧩 Component

/**
 * Renders a facet's actions as a menu that hands the focus back to its button.
 */
export function FacetMenu(
  properties: Readonly<FacetMenuProperties>,
): ReactNode {
  const { className, isSheet, items, trigger } = properties;

  // 🪝 Hooks
  const menu = useStripMenu();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className="contents"
      data-testid="facet-menu"
    >
      <DropdownMenu
        onOpenChange={menu.onOpenChange}
        open={menu.open}
      >
        <DropdownMenuTrigger render={trigger} />
        <DropdownMenuContent className={cn("w-auto", className)}>
          {items
            .filter((item) => item !== undefined)
            .map(({ icon: Icon, label, onSelect }) => (
              <DropdownMenuItem
                key={label}
                className={cn(
                  "pointer-coarse:min-h-11",
                  isSheet === true && "min-h-11",
                )}
                disabled={onSelect === undefined}
                onClick={onSelect}
              >
                <Icon aria-hidden="true" />
                {label}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
