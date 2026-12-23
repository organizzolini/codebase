import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTapTooltip } from "./use-tap-tooltip";
import { LONG_PRESS_MILLISECONDS } from "./use-tap-tooltip.constants";

import type { UseTapTooltipResult } from "./use-tap-tooltip.types";
import type { PointerEvent } from "react";

type Handlers = UseTapTooltipResult["triggerHandlers"];

/**
 * Renders the hook, with a step that calls its latest handlers.
 */
function renderTapTooltip(): {
  change: UseTapTooltipResult["onOpenChange"];
  isOpen: () => boolean;
  run: (step: (handlers: Handlers) => void) => void;
} {
  const { result } = renderHook(() => useTapTooltip());

  return {
    change: (open, details) => {
      act(() => {
        result.current.onOpenChange(open, details);
      });
    },
    isOpen: () => result.current.open,
    run: (step) => {
      act(() => {
        step(result.current.triggerHandlers);
      });
    },
  };
}

/**
 * The start of a press by a kind of pointer.
 */
function toPress(
  pointerType: PointerEvent["pointerType"],
): Pick<PointerEvent, "pointerType"> {
  return { pointerType };
}

describe(useTapTooltip, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTapTooltip());

    expect(Object.keys(result.current)).toStrictEqual([
      "onOpenChange",
      "open",
      "triggerHandlers",
    ]);
    expect(result.current.open).toBe(false);
    expect(Object.keys(result.current.triggerHandlers)).toStrictEqual([
      "onClick",
      "onKeyDown",
      "onPointerCancel",
      "onPointerDown",
    ]);
  });

  it("opens on a tap and closes on the next", () => {
    const { isOpen, run } = renderTapTooltip();

    expect(isOpen()).toBe(false);

    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
      handlers.onClick();
    });

    expect(isOpen()).toBe(true);

    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
      handlers.onClick();
    });

    expect(isOpen()).toBe(false);
  });

  it("opens nothing after a long press, which opens the menu", () => {
    const { isOpen, run } = renderTapTooltip();

    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
      vi.advanceTimersByTime(LONG_PRESS_MILLISECONDS);
      handlers.onClick();
    });

    expect(isOpen()).toBe(false);
  });

  it("closes what a tap opened as a long press begins, leaving only the menu", () => {
    const { isOpen, run } = renderTapTooltip();

    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
      handlers.onClick();
    });
    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
    });

    expect(isOpen()).toBe(false);

    run((handlers) => {
      vi.advanceTimersByTime(LONG_PRESS_MILLISECONDS);
      handlers.onClick();
    });

    expect(isOpen()).toBe(false);
  });

  it.each(["trigger-hover", "trigger-press"])(
    "stays open through a tap's own %s, and closes on a press elsewhere",
    (reason) => {
      const { change, isOpen, run } = renderTapTooltip();

      run((handlers) => {
        handlers.onPointerDown(toPress("touch"));
        handlers.onClick();
      });
      change(false, { reason });

      expect(isOpen()).toBe(true);

      change(false, { reason: "outside-press" });

      expect(isOpen()).toBe(false);
    },
  );

  it("opens and closes as a mouse enters and leaves", () => {
    const { change, isOpen } = renderTapTooltip();

    change(true, { reason: "trigger-hover" });

    expect(isOpen()).toBe(true);

    change(false, { reason: "trigger-hover" });

    expect(isOpen()).toBe(false);
  });

  it("lets the tooltip close itself on a mouse press, even after a tap", () => {
    const { change, isOpen, run } = renderTapTooltip();

    run((handlers) => {
      handlers.onPointerDown(toPress("touch"));
      handlers.onClick();
      handlers.onPointerDown(toPress("mouse"));
    });
    change(false, { reason: "trigger-press" });
    run((handlers) => {
      handlers.onClick();
    });

    expect(isOpen()).toBe(false);
  });

  it.each(["onPointerCancel", "onKeyDown"] as const)(
    "forgets a touch that %s ends",
    (ending) => {
      const { isOpen, run } = renderTapTooltip();

      run((handlers) => {
        handlers.onPointerDown(toPress("touch"));
        handlers[ending]();
        handlers.onClick();
      });

      expect(isOpen()).toBe(false);
    },
  );
});
