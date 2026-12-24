import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Crosshair,
  EllipsisVertical,
  FoldHorizontal,
  Plus,
  Trash2,
} from "lucide-react";

import { Button } from "../../../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../ui/dropdown-menu";
import { useStripMenu } from "../../hooks/use-strip-menu/use-strip-menu";

import type { QueryFacetOptions } from "../../query-strip.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const REVERSE = {
  ASCENDING: { icon: ArrowUp, label: "Ascending" },
  DESCENDING: { icon: ArrowDown, label: "Descending" },
  none: { icon: ArrowUpDown, label: "Reverse" },
} as const;

// 🔖 Type

/** The facet's name, and what its menu can do. */
export interface QueryFacetOptionsMenuProperties {
  className?: string | undefined;
  label: string;
  options: QueryFacetOptions;
}

// 🧩 Component

/**
 * Renders the ellipsis button at a facet's right, opening a menu of what the facet can do.
 */
export function QueryFacetOptionsMenu(
  properties: Readonly<QueryFacetOptionsMenuProperties>,
): ReactNode {
  const { className = "contents", label, options } = properties;

  // 🪝 Hooks
  const { onOpenChange, open } = useStripMenu();

  // 🏗 Setup
  const reverse = REVERSE[options.reverseTo ?? "none"];
  // The first four show only with a handler; the rest are disabled without one.
  const items = [
    ...[
      {
        icon: ChevronsDownUp,
        label: "Collapse all",
        onSelect: options.onCollapseAll,
      },
      {
        icon: ChevronsUpDown,
        label: "Expand all",
        onSelect: options.onExpandAll,
      },
      { ...reverse, onSelect: options.onReverse },
      { icon: Plus, label: "Add another", onSelect: options.onAnother },
    ].filter((item) => item.onSelect !== undefined),
    { icon: ArrowLeft, label: "Move left", onSelect: options.onMoveLeft },
    { icon: ArrowRight, label: "Move right", onSelect: options.onMoveRight },
    { icon: Crosshair, label: "Only", onSelect: options.onOnly },
    { icon: FoldHorizontal, label: "Fold", onSelect: options.onFold },
    ...(options.isKept === true
      ? []
      : [{ icon: Trash2, label: "Remove", onSelect: options.onRemove }]),
  ];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-facet-part=""
      data-slot="query-facet-part"
      data-testid="query-facet-options-menu"
    >
      <DropdownMenu
        onOpenChange={onOpenChange}
        open={open}
      >
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`${label} options`}
              className="bg-background dark:bg-input/30 w-5 px-0"
              size="sm"
              variant="outline"
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent
          align="end"
          className="w-auto"
        >
          {items.map(({ icon: Icon, label: name, onSelect }) => (
            <DropdownMenuItem
              key={name}
              disabled={onSelect === undefined}
              onClick={onSelect}
            >
              <Icon aria-hidden="true" />
              {name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
