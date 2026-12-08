import { EllipsisVertical } from "lucide-react";

import { Button } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../../../../../../../../hooks/controls/use-node-menu/use-node-menu";

import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** The tag and verb the button is named by, and the props its menu trigger gives it. */
export interface QueryOptionEllipsisButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children"
> {
  /**
   * The tag's name.
   */
  name: string;
  /**
   * What the menu does with the tags it takes: Group, Sort or Filter.
   */
  verb: string;
}

// 🧩 Component

/**
 * Renders the ellipsis button at a row's right, which keeps its presses from reaching the row.
 */
export function QueryOptionEllipsisButton(
  properties: Readonly<QueryOptionEllipsisButtonProperties>,
): ReactNode {
  const {
    className = "text-muted-foreground size-5 shrink-0",
    name,
    verb,
    ...rest
  } = properties;

  // 🪝 Hooks
  const { keepPress } = useNodeMenu();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Button
      aria-label={`${verb} by tags beneath ${name}`}
      className={className}
      data-testid="query-option-ellipsis-button"
      onMouseUp={keepPress}
      onPointerDown={keepPress}
      onPointerUp={keepPress}
      size="icon-xs"
      variant="ghost"
      {...rest}
    >
      <EllipsisVertical aria-hidden="true" />
    </Button>
  );
}
