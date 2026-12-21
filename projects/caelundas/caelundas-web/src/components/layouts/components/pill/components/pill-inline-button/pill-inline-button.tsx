import type {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from "react";

// 🔖 Type

/**
 * A pill that presses from inside another button.
 */
export interface PillInlineButtonProperties {
  ariaLabel?: string | undefined;
  /**
   * The pill's classes, on the span.
   */
  buttonClassName?: string | undefined;
  children?: ReactNode;
  className?: string;
  expanded?: boolean | undefined;
  onPress: () => void;
  style?: CSSProperties | undefined;
  testId?: string | undefined;
  title?: string | undefined;
}

// 🧩 Component

/**
 * Draws a pill's button as a span, since a button cannot hold another; the button around it does not see its presses.
 */
export function PillInlineButton(
  properties: Readonly<PillInlineButtonProperties>,
): ReactNode {
  const {
    ariaLabel,
    buttonClassName,
    children,
    className,
    expanded,
    onPress,
    style,
    testId,
    title,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A testId names the button to the tests of what draws it.
  const identity = testId === undefined ? {} : { "data-testid": testId };

  // 💪 Handlers
  const handleClick = (event: MouseEvent): void => {
    event.stopPropagation();
    onPress();
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Enter" || event.key === " ") {
      // Space would scroll the page, and either would press the button around it.
      event.preventDefault();
      event.stopPropagation();
      onPress();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="pill-inline-button"
      style={{ display: "contents" }}
    >
      <span
        aria-expanded={expanded}
        aria-label={ariaLabel}
        className={buttonClassName}
        {...identity}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        style={style}
        tabIndex={0}
        title={title}
      >
        {children}
      </span>
    </div>
  );
}
