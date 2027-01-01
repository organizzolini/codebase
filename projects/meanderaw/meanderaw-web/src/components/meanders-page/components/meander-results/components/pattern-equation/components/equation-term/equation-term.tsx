import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useTapTooltip,
} from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the EquationTerm component.
 */
export interface EquationTermProperties {
  className?: string;
  name: string;
  /** What the attribute is, in words. */
  note: string;
}

// 🧩 Component

/**
 * Renders an attribute an equation names, which says what it is when pointed at, focused or tapped.
 */
export function EquationTerm(
  properties: Readonly<EquationTermProperties>,
): ReactNode {
  const { className = "", name, note } = properties;

  // 🪝 Hooks
  const { onOpenChange, open, triggerHandlers } = useTapTooltip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Tooltip
      onOpenChange={onOpenChange}
      open={open}
    >
      <TooltipTrigger
        aria-description={note}
        className={`cursor-help text-left underline decoration-dotted underline-offset-4 ${className}`}
        closeOnClick={false}
        data-testid="equation-term"
        {...triggerHandlers}
      >
        {name}
      </TooltipTrigger>
      <TooltipContent
        aria-hidden="true"
        role="tooltip"
      >
        {note}
      </TooltipContent>
    </Tooltip>
  );
}
