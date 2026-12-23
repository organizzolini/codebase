import type { PointerEvent } from "react";

// 🏷️ Types

/**
 * What opens a tooltip by touch.
 */
export interface UseTapTooltipResult {
  /**
   * Hears each open and close the tooltip asks for.
   */
  onOpenChange: (open: boolean, details: { reason: string }) => void;
  /**
   * Whether the tooltip is open.
   */
  open: boolean;
  /**
   * What the tooltip's trigger takes to hear a tap.
   */
  triggerHandlers: {
    onClick: () => void;
    onKeyDown: () => void;
    onPointerCancel: () => void;
    onPointerDown: (event: Pick<PointerEvent, "pointerType">) => void;
  };
}
