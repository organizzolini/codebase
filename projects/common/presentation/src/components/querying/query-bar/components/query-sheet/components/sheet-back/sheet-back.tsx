import { ChevronLeft } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

import { Button } from "../../../../../../ui/button";

import type { ReactNode } from "react";

// 🔖 Type

/** Where the button sits, whether it says its name, and its press. */
export interface SheetBackProperties {
  className?: string | undefined;
  /** Draws the arrow alone. */
  isIconOnly?: boolean | undefined;
  onBack: () => void;
}

// 🧩 Component

/**
 * Renders the way back to the list of every strip, taking the focus from the row that led here.
 */
export function SheetBack(
  properties: Readonly<SheetBackProperties>,
): ReactNode {
  const { className, isIconOnly, onBack } = properties;

  // 🪝 Hooks
  const button = useReference<HTMLButtonElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The press that led here took its own button away.
  useEffect(() => {
    button.current?.focus();
  }, [button]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Button
      ref={button}
      aria-label="All options"
      className={className}
      data-testid="sheet-back"
      onClick={onBack}
      variant="ghost"
    >
      <ChevronLeft aria-hidden="true" />
      {isIconOnly ? null : "All options"}
    </Button>
  );
}
