import { Fragment } from "react";

import { Button, ButtonGroupText } from "@codebase/presentation";

import { QueryStripFacet } from "../../../query-bar/components/query-strip-facet/query-strip-facet";
import { CHIP_CLASS_NAME } from "../../group-strip.constants";
import { ChipMenu } from "../chip-menu/chip-menu";

import type { FacetMenu } from "../../../query-bar/components/query-strip-facet/query-strip-facet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A level's name, its possible moves, and its optional remove. */
export interface GroupLevelChipProperties {
  /**
   * The symbol that leads the name.
   */
  icon?: ReactNode;
  label: string;
  /**
   * The tags beneath the level, which its name opens; its name is plain when absent.
   */
  menu?: FacetMenu | undefined;
  onCollapseAll?: (() => void) | undefined;
  onExpandAll?: (() => void) | undefined;
  onMoveLeft?: (() => void) | undefined;
  onMoveRight?: (() => void) | undefined;
  onOnly?: (() => void) | undefined;
  onRemove?: (() => void) | undefined;
  /**
   * The full tag path, for the tooltip and menu.
   */
  title?: string | undefined;
}

// 🧩 Component

/**
 * Renders one grouping level as its name, with an ellipsis menu that moves it left or right, or removes it.
 */
export function GroupLevelChip(
  properties: Readonly<GroupLevelChipProperties>,
): ReactNode {
  const {
    icon,
    label,
    menu,
    onCollapseAll,
    onExpandAll,
    onMoveLeft,
    onMoveRight,
    onOnly,
    onRemove,
    title,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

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
        </ButtonGroupText>
      ) : (
        <QueryStripFacet
          label={title ?? label}
          menu={menu}
          placeholder="Group by..."
          trigger={
            <Button
              className={CHIP_CLASS_NAME}
              size="sm"
              title={title}
              variant="outline"
            >
              {icon}
              {label}
            </Button>
          }
        />
      )}
      <ChipMenu
        label={title ?? label}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
        onOnly={onOnly}
        onRemove={onRemove}
      />
    </Fragment>
  );
}
