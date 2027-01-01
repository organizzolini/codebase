import { useRouter } from "@tanstack/react-router";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef as useReference,
  useState,
} from "react";

import {
  SIDEWAYS_ATTRIBUTE,
  UNMEASURED_WIDTH,
  UPWARD_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

import {
  HOUR_HEIGHT,
  OPENING_HOUR,
  OPENING_MARGIN,
  SETTLE_MILLISECONDS,
  WINDOW_STEP,
} from "./use-grid-scroll.constants";

import type { GridSpan, GridWindow } from "../../calendar-hour-grid.types";
import type {
  HeldPlace,
  UseGridScrollProperties,
  UseGridScrollResult,
} from "./use-grid-scroll.types";

// 🧩 Hook

/**
 * Scrolls every row as one, holds the day on screen as those around it change, and reports one scrolled to past the period.
 */
export function useGridScroll(
  properties: Readonly<UseGridScrollProperties>,
): UseGridScrollResult {
  const { anchorDay, geometry, onDayScroll, period, root, width } = properties;

  // 🪝 Hooks
  const held = useReference<HeldPlace | null>(null);
  // The link's day last scrolled to, or the one scrolling wrote.
  const reached = useReference<null | string>(null);
  const router = useRouter();
  const timer = useReference<null | ReturnType<typeof setTimeout>>(null);
  const [scrolled, setScrolled] = useState<GridWindow | null>(null);

  // 🏗 Setup
  const isMeasured = width > 0;

  // 💪 Handlers
  const settle = useEffectEvent((left: number): void => {
    const middle = findSpan(geometry.days, left + width / 2)?.id;

    if (
      middle !== undefined &&
      (middle < period[0] || middle > period[1]) &&
      middle !== reached.current
    ) {
      reached.current = middle;
      onDayScroll(middle);
    }
  });
  const hold = useEffectEvent((left: number): void => {
    const span = findSpan(geometry.days, left);

    if (span !== undefined) {
      held.current = {
        day: span.id,
        fraction: (left - span.start) / span.width,
      };
    }

    const next = toWindow(left, width);

    setScrolled((last) =>
      last?.[0] === next[0] && last[1] === next[1] ? last : next,
    );
  });
  const handleScroll = useEffectEvent((event: Event): void => {
    const { target } = event;

    if (!(target instanceof HTMLElement) || root.current === null) return;

    if (target.hasAttribute(UPWARD_ATTRIBUTE)) {
      alignRows(root.current, UPWARD_ATTRIBUTE, { top: target.scrollTop });
    }

    if (!target.hasAttribute(SIDEWAYS_ATTRIBUTE)) return;

    const left = target.scrollLeft;

    alignRows(root.current, SIDEWAYS_ATTRIBUTE, { left });
    hold(left);
    clearTimeout(timer.current ?? undefined);
    timer.current = setTimeout(() => {
      settle(left);
    }, SETTLE_MILLISECONDS);
  });
  const restore = useEffectEvent((): void => {
    if (root.current === null || !isMeasured) return;

    const isReached = reached.current === anchorDay;
    const left =
      isReached && held.current !== null
        ? findHeld(geometry.days, held.current)
        : findOpening(geometry.days, { anchorDay, period, width });

    reached.current = anchorDay;
    alignRows(root.current, SIDEWAYS_ATTRIBUTE, { left });
    hold(left);
  });

  // ♻️ Lifecycle
  // Before paint, so the days never jump as those before them load or widen.
  useLayoutEffect(() => {
    restore();
  }, [anchorDay, geometry, isMeasured]);

  // The router puts every scroller back where the last link left it, which is another day here.
  useEffect(
    () =>
      router.subscribe("onRendered", () => {
        restore();
      }),
    [router],
  );

  useLayoutEffect(() => {
    if (root.current === null || !isMeasured) return;

    const hour = root.current.querySelector(
      "[data-slot=event-calendar-time-gutter] > div",
    );
    const height = hour?.getBoundingClientRect().height ?? 0;

    alignRows(root.current, UPWARD_ATTRIBUTE, {
      top: OPENING_HOUR * (height || HOUR_HEIGHT) - OPENING_MARGIN,
    });
  }, [isMeasured, root]);

  useEffect(() => {
    const element = root.current;

    // A scroll does not bubble, so the rows' are caught on the way down.
    element?.addEventListener("scroll", handleScroll, { capture: true });

    return () => {
      element?.removeEventListener("scroll", handleScroll, { capture: true });
      clearTimeout(timer.current ?? undefined);
    };
  }, [root]);

  // 🎁 Result
  return { window: scrolled ?? toPeriodWindow(geometry.days, period) };
}

// 🔏 Private Functions

/**
 * Scrolls every marked row to one place; one already there is left, so none answers another for ever.
 */
function alignRows(
  root: HTMLElement,
  attribute: string,
  { left, top }: Readonly<{ left?: number; top?: number }>,
): void {
  for (const row of root.querySelectorAll(`[${attribute}]`)) {
    if (left !== undefined && Math.abs(row.scrollLeft - left) >= 1) {
      row.scrollLeft = left;
    }

    if (top !== undefined && Math.abs(row.scrollTop - top) >= 1) {
      row.scrollTop = top;
    }
  }
}

/**
 * Where the held place is now; the start when its day is no longer drawn.
 */
function findHeld(days: readonly GridSpan[], held: HeldPlace): number {
  for (const { id, start, width } of days) {
    if (id === held.day) return start + held.fraction * width;
  }

  return 0;
}

/**
 * Where a period opens: at the link's day, less what would show past the period's last.
 */
function findOpening(
  days: readonly GridSpan[],
  {
    anchorDay,
    period: [first, last],
    width,
  }: Readonly<Pick<UseGridScrollProperties, "anchorDay" | "period" | "width">>,
): number {
  let opening = 0;
  let start = 0;
  let end = 0;

  for (const day of days) {
    if (day.id === first) start = day.start;
    if (day.id === anchorDay) opening = day.start;
    if (day.id === last) end = day.start + day.width;
  }

  return Math.max(start, Math.min(opening, end - width));
}

/**
 * The day a place is in; the last for any past it.
 */
function findSpan(
  days: readonly GridSpan[],
  left: number,
): GridSpan | undefined {
  for (const day of days) {
    if (left < day.start + day.width) return day;
  }

  return days.at(-1);
}

/**
 * The start of the period, drawn until the page is measured.
 */
function toPeriodWindow(
  days: readonly GridSpan[],
  [first, last]: readonly [string, string],
): GridWindow {
  let from = 0;
  let to = 0;

  for (const day of days) {
    if (day.id === first) from = day.start;
    if (day.id === last) to = day.start + day.width;
  }

  return [from, Math.min(to, from + UNMEASURED_WIDTH)];
}

/**
 * What is on screen and a step around it, in whole steps.
 */
function toWindow(left: number, width: number): GridWindow {
  return [
    (Math.floor(left / WINDOW_STEP) - 1) * WINDOW_STEP,
    (Math.ceil((left + width) / WINDOW_STEP) + 1) * WINDOW_STEP,
  ];
}
