import { EllipsisVertical } from "lucide-react";

import { Button } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../hooks/use-node-menu/use-node-menu";

import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** The tag and verb naming the button, plus its trigger's props. */
export interface QueryOptionEllipsisButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children"
> {
  className?: string;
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
  const { className = "contents", name, verb, ...rest } = properties;

  // 🪝 Hooks
  const { keepPress } = useNodeMenu();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-ellipsis-button"
    >
      <Button
        aria-label={`${verb} by tags beneath ${name}`}
        className="text-muted-foreground relative size-5 shrink-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
        onPointerDown={keepPress}
        onPointerUp={keepPress}
        size="icon-xs"
        variant="ghost"
        {...rest}
      >
        <EllipsisVertical aria-hidden="true" />
      </Button>
    </div>
  );
}
