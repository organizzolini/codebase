import { ArrowDown, ArrowUp } from "lucide-react";
import { Fragment } from "react";

import { Button, ButtonGroupText } from "@codebase/presentation";

import { ChipMenu } from "../../../group-strip/components/chip-menu/chip-menu";
import { CHIP_CLASS_NAME } from "../../../group-strip/group-strip.constants";
import { QueryStripFacet } from "../../../query-bar/components/query-strip-facet/query-strip-facet";

import type { GroupSort } from "../../../group-strip/components/event-group-tree/event-group-tree.types";
import type { FacetMenu } from "../../../query-bar/components/query-strip-facet/query-strip-facet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A sort's name, direction, flip handler, optional tags menu and moves. */
export interface SortChipProperties {
  direction: GroupSort["direction"];
  /**
   * The symbol that leads the name.
   */
  icon?: ReactNode;
  label: string;
  /**
   * The tags beneath the sort, which its name opens; its name is plain when absent.
   */
  menu?: FacetMenu | undefined;
  onFlip: () => void;
  onMoveLeft?: (() => void) | undefined;
  onMoveRight?: (() => void) | undefined;
  onOnly?: (() => void) | undefined;
  onRemove?: (() => void) | undefined;
  /**
   * The full tag path, for the tooltip.
   */
  title?: string | undefined;
}

// 🧩 Component

/** Renders one sort as its name and direction, opening the tags beneath it, with an ellipsis menu to reverse, move or remove it. */
export function SortChip(properties: Readonly<SortChipProperties>): ReactNode {
  const {
    direction,
    icon,
    label,
    menu,
    onFlip,
    onMoveLeft,
    onMoveRight,
    onOnly,
    onRemove,
    title,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isAscending = direction === "asc";
  const directionName = isAscending ? "ascending" : "descending";
  const arrow = isAscending ? (
    <ArrowUp aria-hidden="true" />
  ) : (
    <ArrowDown aria-hidden="true" />
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Fragment>
      {menu === undefined ? (
        <ButtonGroupText
          className={CHIP_CLASS_NAME}
          title={title}
        >
          {icon}
          {label}
          {arrow}
          <span className="sr-only">{directionName}</span>
        </ButtonGroupText>
      ) : (
        <QueryStripFacet
          label={title ?? label}
          menu={menu}
          placeholder="Sort by..."
          trigger={
            <Button
              aria-label={`Sorted by ${label}, ${directionName}`}
              className={CHIP_CLASS_NAME}
              size="sm"
              title={title}
              variant="outline"
            >
              {icon}
              {label}
              {arrow}
            </Button>
          }
        />
      )}
      <ChipMenu
        label={title ?? label}
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
        onOnly={onOnly}
        onRemove={onRemove}
        onReverse={onFlip}
        reverseTo={isAscending ? "desc" : "asc"}
      />
    </Fragment>
  );
}
