import { PillContent } from "./components/pill-content/pill-content";
import { PillInlineButton } from "./components/pill-inline-button/pill-inline-button";
import {
  DEFAULT_PILL_CLASS_NAME,
  PILL_BUTTON_CLASS_NAME,
} from "./pill.constants";

import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * What a pill says and how it is drawn.
 */
export interface PillProperties {
  /**
   * Names a button pill for a screen reader.
   */
  ariaLabel?: string | undefined;
  /**
   * Extra content after the label.
   */
  children?: ReactNode;
  /**
   * Replaces the default pill; draw it bare inside a box with `BARE_PILL_CLASS_NAME`.
   */
  className?: string;
  count?: number | undefined;
  /**
   * Draws only the icon and the count, for a row too slim for the name.
   */
  dense?: boolean | undefined;
  /**
   * Whether what the pill opens is open; sets its chevron and `aria-expanded`.
   */
  expanded?: boolean | undefined;
  /**
   * The symbol that leads the label.
   */
  icon?: ReactNode;
  /**
   * Whether the pill presses from inside another button, as in an hour-grid block.
   */
  isInline?: boolean | undefined;
  label?: string | undefined;
  /**
   * Replaces the label's default truncation.
   */
  labelClassName?: string | undefined;
  /**
   * The pill is a button with a handler, and plain with none.
   */
  onPress?: (() => void) | undefined;
  /**
   * Tints the pill.
   */
  style?: CSSProperties | undefined;
  testId?: string | undefined;
  title?: string | undefined;
}

// 🧩 Component

/**
 * Draws a pill of a label, an icon and a count, tinted by its style; a button when given a handler.
 */
export function Pill(properties: Readonly<PillProperties>): ReactNode {
  const {
    ariaLabel,
    children,
    className = DEFAULT_PILL_CLASS_NAME,
    count,
    dense = false,
    expanded,
    icon,
    isInline,
    label,
    labelClassName = "truncate",
    onPress,
    style,
    testId,
    title,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A testId names a pill to the tests of what draws it.
  const identity = testId === undefined ? {} : { "data-testid": testId };
  const content = (
    <PillContent
      count={count}
      dense={dense}
      expanded={expanded}
      icon={icon}
      isButton={onPress !== undefined}
      label={label}
      labelClassName={labelClassName}
    >
      {children}
    </PillContent>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (onPress !== undefined && isInline === true) {
    return (
      <PillInlineButton
        ariaLabel={ariaLabel}
        buttonClassName={`${className} ${PILL_BUTTON_CLASS_NAME}`}
        expanded={expanded}
        onPress={onPress}
        style={style}
        testId={testId}
        title={title}
      >
        {content}
      </PillInlineButton>
    );
  }

  if (onPress !== undefined) {
    return (
      <button
        aria-expanded={expanded}
        aria-label={ariaLabel}
        className={`${className} ${PILL_BUTTON_CLASS_NAME}`}
        data-testid="pill"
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
      data-testid="pill"
      {...identity}
      style={style}
      title={title}
    >
      {content}
    </div>
  );
}
