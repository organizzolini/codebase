import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import type {
  UseWidthReloadProperties,
  UseWidthReloadResult,
} from "./use-width-reload.types";

// 🧩 Hook

/**
 * Reloads the page when the width changes the layout a link with no layout opens on; a width change navigates nowhere.
 */
export function useWidthReload(
  properties: Readonly<UseWidthReloadProperties>,
): UseWidthReloadResult {
  const { isLayoutNamed, isWide } = properties;

  // 🪝 Hooks
  // Typed by hand, as in IndexError.
  const router: { invalidate: () => Promise<void> } = useRouter();
  const wasWide = useReference(isWide);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (wasWide.current === isWide) {
      return;
    }

    wasWide.current = isWide;

    if (!isLayoutNamed) {
      void router.invalidate();
    }
  }, [isLayoutNamed, isWide, router, wasWide]);

  // 🎁 Result
  return {};
}
