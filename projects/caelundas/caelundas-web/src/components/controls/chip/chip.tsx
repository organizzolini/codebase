import { CHIP_BUTTON_CLASS_NAME, CHIP_PILL_CLASS_NAME } from "./chip.constants";
import { ChipContent } from "./components/chip-content/chip-content";

import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * What a chip says and how it is drawn.
 */
export interface ChipProperties {
  /**
   * Names a button chip for a screen reader.
   */
  ariaLabel?: string | undefined;
  /**
   * Extra content after the label.
   */
  children?: ReactNode;
  /**
   * Replaces the default pill; draw it bare inside a box with `CHIP_BARE_CLASS_NAME`.
   */
  className?: string;
  count?: number | undefined;
  /**
   * Draws only the icon and the count, for a row too slim for the name.
   */
  dense?: boolean | undefined;
  /**
   * Whether what the chip opens is open; sets its chevron and `aria-expanded`.
   */
  expanded?: boolean | undefined;
  /**
   * The symbol that leads the label.
   */
  icon?: ReactNode;
  label?: string | undefined;
  /**
   * Replaces the label's default truncation.
   */
  labelClassName?: string | undefined;
  /**
   * The chip is a button with a handler, and plain with none.
   */
  onPress?: (() => void) | undefined;
  /**
   * Tints the chip.
   */
  style?: CSSProperties | undefined;
  testId?: string | undefined;
  title?: string | undefined;
}

// 🧩 Component

/**
 * Draws a pill of a label, an icon and a count, tinted by its style; a button when given a handler.
 */
export function Chip(properties: Readonly<ChipProperties>): ReactNode {
  const {
    ariaLabel,
    children,
    className = CHIP_PILL_CLASS_NAME,
    count,
    dense = false,
    expanded,
    icon,
    label,
    labelClassName = "truncate",
    onPress,
    style,
    testId,
    title,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A testId names a chip to the tests of what draws it.
  const identity = testId === undefined ? {} : { "data-testid": testId };
  const content = (
    <ChipContent
      count={count}
      dense={dense}
      expanded={expanded}
      icon={icon}
      isButton={onPress !== undefined}
      label={label}
      labelClassName={labelClassName}
    >
      {children}
    </ChipContent>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (onPress !== undefined) {
    return (
      <button
        aria-expanded={expanded}
        aria-label={ariaLabel}
        className={`${className} ${CHIP_BUTTON_CLASS_NAME}`}
        data-testid="chip"
        onClick={onPress}
        {...identity}
        style={style}
        title={title}
        type="button"
      >
        {content}
      </button>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="chip"
      {...identity}
      style={style}
      title={title}
    >
      {content}
    </div>
  );
}
