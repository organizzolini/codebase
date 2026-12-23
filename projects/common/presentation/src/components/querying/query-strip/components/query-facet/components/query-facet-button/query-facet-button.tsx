import { cn } from "cn";

import { Button } from "../../../../../../ui/button";

import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** A button's face, plus what its trigger passes on. */
export interface QueryFacetButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children" | "className" | "title"
> {
  /**
   * A sort's arrow, drawn after the label.
   */
  arrow?: ReactNode;
  /**
   * Added to the button itself.
   */
  buttonClassName?: string | undefined;
  className?: string | undefined;
  /**
   * Drawn before the label.
   */
  icon?: ReactNode;
  /**
   * Draws the icon alone, the label naming the button.
   */
  iconOnly?: boolean | undefined;
  label: string;
  /**
   * The full text, for the tooltip and a screen reader.
   */
  title?: string | undefined;
}

// 🧩 Component

/**
 * Renders one button of a facet: its icon, label and sort arrow.
 */
export function QueryFacetButton(
  properties: Readonly<QueryFacetButtonProperties>,
): ReactNode {
  const {
    arrow,
    buttonClassName,
    className = "contents",
    icon,
    iconOnly = false,
    label,
    title,
    ...rest
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A sort's title says its order, so it names even an icon-only button.
  const name = iconOnly && !arrow ? label : (title ?? label);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-facet-button"
    >
      <Button
        aria-label={name}
        className={cn(
          "bg-background dark:bg-input/30",
          iconOnly ? "w-8 px-0" : "min-w-0 shrink",
          buttonClassName,
        )}
        size={iconOnly ? "icon-sm" : "sm"}
        title={title}
        variant="outline"
        {...rest}
      >
        {icon}
        {iconOnly ? null : (
          <span className="max-w-64 min-w-0 truncate">{label}</span>
        )}
        {arrow}
      </Button>
    </div>
  );
}
