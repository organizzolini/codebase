import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { toCompleteLink } from "../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";

import type {
  UseCompleteLinkOptions,
  UseCompleteLinkResult,
} from "./use-complete-link.types";

// 🧩 Hook

/**
 * Rewrites a link once the attributes are read: to what the database has of its view, and to hold each required filter.
 */
export function useCompleteLink(
  options: Readonly<UseCompleteLinkOptions>,
): UseCompleteLinkResult {
  const { attributes, search, valuedAttributes } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup
  const known = useMemo(
    () =>
      valuedAttributes === undefined
        ? undefined
        : toCompleteLink(search, valuedAttributes, attributes),
    [attributes, search, valuedAttributes],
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
