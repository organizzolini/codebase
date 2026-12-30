import { ChevronDown, X } from "lucide-react";

import { Button } from "@codebase/presentation";

import type { QueryStripModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The Focus strip, and whether its choices are open. */
export interface SkyfieldFocusButtonProperties {
  className?: string;
  focus: QueryStripModel;
  isChoosing: boolean;
  onPress: () => void;
}

// 🧩 Component

/**
 * Renders what the sky is focused on, which opens its choices, and what clears it.
 */
export function SkyfieldFocusButton(
  properties: Readonly<SkyfieldFocusButtonProperties>,
): ReactNode {
  const { className, focus, isChoosing, onPress } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { icon: Icon, title } = focus;
  const [target] = focus.facets;
  const clear = target?.segments?.[0];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-focus-button"
    >
      <Button
        aria-expanded={isChoosing}
        aria-label={`${title}: ${target?.title ?? ""}`}
        className="min-h-11 min-w-0 flex-1 justify-start"
        onClick={onPress}
        variant="outline"
      >
        {Icon ? <Icon aria-hidden="true" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">
          {target?.label}
        </span>
        <ChevronDown aria-hidden="true" />
      </Button>
      {clear ? (
        <Button
          aria-label={clear.label}
          className="size-11 shrink-0"
          onClick={clear.onPress}
          variant="ghost"
        >
          <X aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
