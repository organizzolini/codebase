import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { toKnownView } from "../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";

import type {
  UseKnownViewOptions,
  UseKnownViewResult,
} from "./use-known-view.types";

// 🧩 Hook

/**
 * Rewrites a link that took a view before the attributes were read, once they are, to what the database has of it.
 */
export function useKnownView(
  options: Readonly<UseKnownViewOptions>,
): UseKnownViewResult {
  const { search, valuedAttributes } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup
  const known = useMemo(
    () =>
      valuedAttributes === undefined
        ? undefined
        : toKnownView(search, valuedAttributes),
    [valuedAttributes, search],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (known === undefined) return;

    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, ...known }),
    });
  }, [known, navigate]);

  // 🎁 Result
  return { known };
}
