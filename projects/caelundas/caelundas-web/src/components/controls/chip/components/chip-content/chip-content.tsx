import { ChevronDown, ChevronRight } from "lucide-react";
import { Fragment } from "react";

import { CHIP_COUNT_CLASS_NAME } from "../../chip.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a chip says: its icon, label, count and extras.
 */
export interface ChipContentProperties {
  children?: ReactNode;
  count?: number | undefined;
  dense: boolean;
  expanded?: boolean | undefined;
  icon?: ReactNode;
  /**
   * Whether the chip is a button, which draws its chevron.
   */
  isButton: boolean;
  label?: string | undefined;
  labelClassName: string;
}

// 🧩 Component

/**
 * The inside of a chip: a chevron when it presses, its icon, its label unless dense, its count and extras.
 */
export function ChipContent(
  properties: Readonly<ChipContentProperties>,
): ReactNode {
  const {
    children,
    count,
    dense,
    expanded,
    icon,
    isButton,
    label,
    labelClassName,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Chevron = expanded === true ? ChevronDown : ChevronRight;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Fragment>
      {isButton && !dense ? (
        <Chevron
          aria-hidden="true"
          className="size-3 shrink-0"
        />
      ) : null}
      {icon}
      {dense || label === undefined ? null : (
        <span className={labelClassName}>{label}</span>
      )}
      {children}
      {count === undefined ? null : (
        <span
          className={CHIP_COUNT_CLASS_NAME}
          data-testid="chip-count"
        >
          {count}
        </span>
      )}
    </Fragment>
  );
}
