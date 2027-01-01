import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect } from "react";

import { LABEL_ATTRIBUTE } from "../../../../layout-calendar.constants";
import {
  HEADINGS_ATTRIBUTE,
  HOURS_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

import type {
  UseLabelPlaceProperties,
  UseLabelPlaceResult,
} from "./use-label-place.types";

// 🧩 Hook

/**
 * Keeps the events' labels below the headings as the page scrolls the hours behind them.
 */
export function useLabelPlace(
  properties: Readonly<UseLabelPlaceProperties>,
): UseLabelPlaceResult {
  const { geometry, root, window } = properties;

  // 🪝 Hooks
  const { subscribe } = useRouter();

  // 🏗 Setup

  // 💪 Handlers
  const placeLabels = useCallback((): void => {
    const headings = root.current?.querySelector(`[${HEADINGS_ATTRIBUTE}]`);
    const hours = root.current?.querySelector(`[${HOURS_ATTRIBUTE}]`);

    if (!headings || !hours) return;

    const covered =
      headings.getBoundingClientRect().bottom -
      hours.getBoundingClientRect().top;
    const top = `${String(Math.max(0, covered))}px`;

    // Set on each label, as a property they inherit restyles the whole grid on every scroll.
    for (const label of hours.querySelectorAll<HTMLElement>(
      `[${LABEL_ATTRIBUTE}]`,
    )) {
      if (label.style.top !== top) label.style.top = top;
    }
  }, [root]);

  // ♻️ Lifecycle
  // The labels of events just drawn are new, and start at the top.
  useLayoutEffect(() => {
    placeLabels();
  }, [geometry, placeLabels, window]);

  // A link opens the groups above the hours, which moves the hours.
  useEffect(
    () => subscribe("onRendered", placeLabels),
    [placeLabels, subscribe],
  );

  useEffect(() => {
    document.addEventListener("scroll", placeLabels);

    return () => {
      document.removeEventListener("scroll", placeLabels);
    };
  }, [placeLabels]);

  // 🎁 Result
  return {};
}
