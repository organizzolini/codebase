import { useCallback, useMemo, useRef as useReference, useState } from "react";

import {
  LONG_PRESS_MILLISECONDS,
  TAP_ECHO_REASONS,
} from "./use-tap-tooltip.constants";

import type { UseTapTooltipResult } from "./use-tap-tooltip.types";
import type { PointerEvent } from "react";

// 🧩 Hook

/**
 * Lets a tap open and close a tooltip, which by itself answers only a mouse and the keyboard.
 */
export function useTapTooltip(): UseTapTooltipResult {
  // 🪝 Hooks
  const [open, setOpen] = useState(false);
  // The touch under way, and whether the tooltip was open when it began; a tap toggles from that.
  const press = useReference<null | { startedAt: number; wasOpen: boolean }>(
    null,
  );
  const openedByTap = useReference(false);

  // 🏗 Setup

  // 💪 Handlers
  const onOpenChange = useCallback<UseTapTooltipResult["onOpenChange"]>(
    (next, { reason }) => {
      // The tooltip closes on any press, and on the mouse a browser imitates after a tap; the tap itself decides instead.
      if (!next && openedByTap.current && TAP_ECHO_REASONS.has(reason)) {
        return;
      }

      openedByTap.current = false;
      setOpen(next);
    },
    [openedByTap],
  );
  const triggerHandlers = useMemo(() => {
    // A touch that scrolls or never clicks must not turn a later keyboard click into a tap.
    const forgetPress = (): void => {
      press.current = null;
    };

    return {
      onClick: (): void => {
        const ended = press.current;

        press.current = null;

        // A long press opened the menu, so the click some browsers send after it opens nothing.
        if (
          ended !== null &&
          performance.now() - ended.startedAt < LONG_PRESS_MILLISECONDS
        ) {
          openedByTap.current = !ended.wasOpen;
          setOpen(!ended.wasOpen);
        }
      },
      onKeyDown: forgetPress,
      onPointerCancel: forgetPress,
      onPointerDown: (event: Pick<PointerEvent, "pointerType">): void => {
        press.current =
          event.pointerType === "mouse"
            ? null
            : { startedAt: performance.now(), wasOpen: open };

        // Closed at once, so a long press never leaves the card open beside the menu.
        if (openedByTap.current) {
          openedByTap.current = false;
          setOpen(false);
        }
      },
    };
  }, [open, openedByTap, press]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { onOpenChange, open, triggerHandlers };
}
