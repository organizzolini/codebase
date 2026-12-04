import { Fragment } from "react";

import {
  Button,
  ButtonGroupText,
  buttonGroupVariants,
} from "@codebase/presentation";

import { QueryStripFacet } from "../../../../querying/query-bar/components/query-strip-facet/query-strip-facet";
import { CHIP_CLASS_NAME } from "../../chip.constants";
import { ChipMenu } from "../chip-menu/chip-menu";

import { describeDirection } from "./strip-chip.utilities";

import type { FacetMenu } from "../../../../querying/query-bar/components/query-strip-facet/query-strip-facet.types";
import type { ChipMenuProperties } from "../chip-menu/chip-menu";
import type { ReactNode } from "react";

// 🔖 Type

/** A chip's name, tags menu, optional direction and ellipsis-menu actions. */
export interface StripChipProperties extends Omit<
  ChipMenuProperties,
  "className" | "label" | "reverseTo"
> {
  className?: string;
  /**
   * A sort's direction, drawn as an arrow; Reverse turns it to the other.
   */
  direction?: "asc" | "desc" | undefined;
  /**
   * The symbol that leads the name.
   */
  icon?: ReactNode;
  label: string;
  /**
   * The tags beneath the chip, which its name opens; its name is plain when absent.
   */
  menu?: FacetMenu | undefined;
  /**
   * What the tags menu's search asks for.
   */
  placeholder: string;
  /**
   * The full tag path, for the tooltip and menu.
   */
  title?: string | undefined;
}

// 🧩 Component

/**
 * Renders a strip chip as its name, opening the tags beneath it, with an ellipsis menu to reverse, move, keep only or remove it.
 */
export function StripChip(
  properties: Readonly<StripChipProperties>,
): ReactNode {
  const {
    className,
    direction,
    icon,
    label,
    menu,
    placeholder,
    title,
    ...actions
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const sorted = describeDirection(label, direction);
  const name = title ?? label;
  const face = (
    <Fragment>
      {icon}
      {label}
      {sorted && <sorted.Arrow aria-hidden="true" />}
    </Fragment>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-slot="button-group"
      data-testid="strip-chip"
    >
      <div className={buttonGroupVariants()}>
        {menu === undefined ? (
          <ButtonGroupText
            className={CHIP_CLASS_NAME}
            title={title}
          >
            {face}
            {sorted && <span className="sr-only">{sorted.name}</span>}
          </ButtonGroupText>
        ) : (
          <QueryStripFacet
            label={name}
            menu={menu}
            placeholder={placeholder}
            trigger={
              <Button
                aria-label={sorted?.ariaLabel}
                className={CHIP_CLASS_NAME}
                size="sm"
                title={title}
                variant="outline"
              >
                {face}
              </Button>
            }
          />
        )}
        <ChipMenu
          {...actions}
          label={name}
          reverseTo={sorted?.reverseTo}
        />
      </div>
    </div>
  );
}
