import { useLayoutEffect, useRef as useReference, useState } from "react";

import { STICKY_STYLE, STRIP_HEIGHT } from "./use-toolbar-sticky.constants";

import type { UseToolbarStickyResult } from "./use-toolbar-sticky.types";

// 🧩 Hook

/**
 * Pins the toolbar to the top of the page, no more of it than one strip's height, so the rest scrolls away and a strip is always there to scroll back by; the layout beneath is clipped at the toolbar's edge, leaving only the background behind it.
 */
export function useToolbarSticky(isEnabled: boolean): UseToolbarStickyResult {
  // 🪝 Hooks
  const reference = useReference<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  // 🏗 Setup
  const style = isEnabled
    ? { ...STICKY_STYLE, top: Math.min(0, STRIP_HEIGHT - height) }
    : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const element = reference.current;

    if (!isEnabled || element === null) {
      return () => {};
    }

    // The element after the toolbar is the layout; set directly, not through
    // state, so a scroll redraws nothing.
    const layout = element.nextElementSibling;
    const measure = (): void => {
      setHeight(element.getBoundingClientRect().height);
    };
    const clip = (): void => {
      if (layout instanceof HTMLElement) {
        const hidden = Math.max(
          0,
          element.getBoundingClientRect().bottom -
            layout.getBoundingClientRect().top,
        );

        layout.style.clipPath =
          hidden > 0 ? `inset(calc(${String(hidden)} * 1px) 0 0)` : "";
      }
    };
    const observer = new ResizeObserver(() => {
      measure();
      clip();
    });

    observer.observe(element);
    measure();
    clip();
    window.addEventListener("scroll", clip, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", clip);

      if (layout instanceof HTMLElement) {
        layout.style.clipPath = "";
      }
    };
  }, [isEnabled, reference]);

  // 🎁 Result
  return { reference, style };
}
