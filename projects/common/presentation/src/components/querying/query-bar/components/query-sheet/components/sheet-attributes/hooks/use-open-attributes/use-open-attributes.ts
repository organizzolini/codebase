import { useEffect, useRef as useReference, useState } from "react";

import type { UseOpenAttributesResult } from "./use-open-attributes.types";

// 🔐 Private Constants

/** The height of the shortcuts stuck to the scroller's top. */
const SHORTCUTS = 56;

// 🧩 Hook

/**
 * Keeps which attributes are open, and scrolls to one gone to, focusing it.
 */
export function useOpenAttributes(
  onOpen: ((slug: string) => void) | undefined,
): UseOpenAttributesResult {
  // 🪝 Hooks
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const [target, setTarget] = useState<{ path: string }>();
  const scroller = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers
  const goTo = (path: readonly string[]): void => {
    const key = path.join("-");

    // An attribute opens, and has its values read.
    if (path.length === 2) {
      setOpened((last) => new Set(last).add(key));
      onOpen?.(path[1] ?? "");
    }

    setTarget({ path: key });
  };
  const toggle = (path: readonly string[], slug: string): void => {
    const key = path.join("-");
    const next = new Set(opened);

    if (!next.delete(key)) {
      next.add(key);
      onOpen?.(slug);
    }

    setOpened(next);
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const body = scroller.current;
    const place = body?.querySelector(`[data-path="${target?.path ?? ""}"]`);

    if (!body || !place) return;

    place
      .querySelector<HTMLElement>("[data-target]")
      ?.focus({ preventScroll: true });
    // Only this box moves, clear of the shortcuts stuck to its top.
    body.scrollTop +=
      place.getBoundingClientRect().top -
      body.getBoundingClientRect().top -
      SHORTCUTS;
  }, [target]);

  // 🎁 Result
  return { goTo, opened, scroller, toggle };
}
