import { useEffect, useRef as useReference } from "react";

import { useIsMobile } from "../../../../../../../hooks/use-mobile";

import type { UsePhoneLayoutOptions } from "./use-phone-layout.types";

// 🧩 Hook

/**
 * Turns a link to the grid into the list on a phone, which is too narrow for columns.
 */
export function usePhoneLayout(options: Readonly<UsePhoneLayoutOptions>): void {
  const { onChange, value } = options;

  // 🪝 Hooks
  const isPhone = useIsMobile();
  const isAsked = useReference(false);

  // 🏗 Setup
  const isRedirected = isPhone && value.layout === "grid";

  // 💪 Handlers

  // ♻️ Lifecycle
  // Asked once an arrival, as a page may draw again before it follows; and
  // replaced, or Back would return to the grid and be turned away again.
  useEffect(() => {
    if (isRedirected && !isAsked.current) {
      onChange(
        { ...value, layout: "list" },
        { replace: true, resetScroll: false },
      );
    }
    isAsked.current = isRedirected;
  }, [isRedirected, onChange, value]);

  // 🎁 Result
}
