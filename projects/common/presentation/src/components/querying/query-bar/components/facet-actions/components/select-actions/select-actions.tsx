import { Crosshair, FoldHorizontal, Replace, Trash2 } from "lucide-react";
import { useRef as useReference } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../../../ui/popover";
import { QueryMenuTree } from "../../../../../query-menu-tree/query-menu-tree";
import { useStripMenu } from "../../../../../query-strip/hooks/use-strip-menu/use-strip-menu";
import { MOVES } from "../../facet-actions.constants";
import { FacetMenu } from "../facet-menu/facet-menu";

import type {
  QueryFacetOptions,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type { FacetMenuProperties } from "../facet-menu/facet-menu";
import type { ReactNode } from "react";

// 🔖 Type

/** One of Select's facets, which hands its own actions over. */
export interface SelectActionsProperties extends Omit<
  FacetMenuProperties,
  "items"
> {
  /** The facet's name. */
  label: string;
  options: QueryFacetOptions;
  /** The tree that swaps the facet for another, opened by Replace. */
  replace?: QueryMenuModel | undefined;
}

// 🧩 Component

/**
 * Renders a Select facet's actions: Replace, the moves, Only, Fold and Remove.
 */
export function SelectActions(
  properties: Readonly<SelectActionsProperties>,
): ReactNode {
  const { className, isSheet, label, options, replace, trigger } = properties;
  const { isKept, onFold, onMoveLeft, onMoveRight, onOnly, onRemove } = options;

  // 🪝 Hooks
  const replacing = useStripMenu();
  const wrapper = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const items = [
    replace && {
      icon: Replace,
      label: "Replace…",
      onSelect: () => {
        replacing.onOpenChange(true);
      },
    },
    { ...(isSheet ? MOVES.up : MOVES.left), onSelect: onMoveLeft },
    { ...(isSheet ? MOVES.down : MOVES.right), onSelect: onMoveRight },
    { icon: Crosshair, label: "Only", onSelect: onOnly },
    onFold && { icon: FoldHorizontal, label: "Fold", onSelect: onFold },
    isKept === true
      ? undefined
      : { icon: Trash2, label: "Remove", onSelect: onRemove },
  ];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={wrapper}
      className="contents"
      data-testid="select-actions"
    >
      <FacetMenu
        className={className}
        isSheet={isSheet}
        items={items}
        trigger={trigger}
      />
      {replace ? (
        <Popover
          onOpenChange={replacing.onOpenChange}
          open={replacing.open}
        >
          {/* Only where the tree is placed: Replace opens it. */}
          <PopoverTrigger
            nativeButton={false}
            render={
              <span
                aria-hidden="true"
                className="absolute self-end"
                tabIndex={-1}
              />
            }
          />
          <PopoverContent
            align="start"
            aria-label={`Replace ${label}`}
            className="max-h-(--available-height) w-[min(32rem,calc(100vw-2rem))] max-w-none overflow-y-auto p-0"
            finalFocus={() => wrapper.current?.querySelector("button") ?? true}
          >
            <QueryMenuTree
              {...replace}
              label={`Replace ${label}`}
              onValueChange={(next) => {
                replace.onValueChange(next);
                replacing.onOpenChange(false);
              }}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
