import { useRouter } from "@tanstack/react-router";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef as useReference,
  useState,
} from "react";

import {
  HOURS_ATTRIBUTE,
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
  LinkPlace,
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
  // The period and day last opened at, and the day scrolling reported since.
  const link = useReference<LinkPlace>({ opened: null, reported: null });
  const { subscribe } = useRouter();
  const timer = useReference<null | ReturnType<typeof setTimeout>>(null);
  const [scrolled, setScrolled] = useState<GridWindow | null>(null);

  // 🏗 Setup
  const isMeasured = width > 0;
  const opening = [...period, anchorDay].join("|");

  // 💪 Handlers
  const settle = useEffectEvent((left: number): void => {
    const middle = findSpan(geometry.days, left + width / 2)?.id;

    if (middle === undefined || middle === link.current.reported) return;

    // A day back in the period takes back the one reported.
    const isPast = !isWithin(middle, period);

    link.current.reported = isPast ? middle : null;

    if (isPast) onDayScroll(middle);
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

    const { opened, reported } = link.current;
    const isHeld = opened === opening || isWithin(reported, period);
    const left = findPlace(geometry.days, {
      anchorDay,
      held: isHeld ? held.current : null,
      period,
      width,
    });

    if (opened === null) openHours(root.current);

    link.current = {
      opened: opening,
      reported: opened === opening ? reported : null,
    };
    alignRows(root.current, SIDEWAYS_ATTRIBUTE, { left });
    hold(left);
    coverHours(root.current);
  });

  // ♻️ Lifecycle
  // Before paint, so the days never jump as those before them load or widen.
  useLayoutEffect(() => {
    restore();
  }, [geometry, isMeasured, opening]);

  // The router puts every scroller back where the last link left it, which is another day here.
  useEffect(
    () =>
      subscribe("onRendered", () => {
        restore();
      }),
    [subscribe],
  );

  useEffect(() => {
    const element = root.current;
    const handlePageScroll = (): void => {
      if (element !== null) coverHours(element);
    };

    // A scroll does not bubble, so the rows' are caught on the way down.
    element?.addEventListener("scroll", handleScroll, { capture: true });
    document.addEventListener("scroll", handlePageScroll);

    return () => {
      document.removeEventListener("scroll", handlePageScroll);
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
 * Writes how much of the hours the headings cover, which a page scrolling behind them moves the events' labels down by.
 */
function coverHours(root: HTMLElement): void {
  const headings = root.firstElementChild?.getBoundingClientRect();
  const hours = root
    .querySelector(`[${HOURS_ATTRIBUTE}]`)
    ?.getBoundingClientRect();
  const covered = Math.max(0, (headings?.bottom ?? 0) - (hours?.top ?? 0));

  root.style.setProperty("--grid-covered", `${String(covered)}px`);
}

/**
 * Where the held day is now; without one, the link's day, less what would show past the period's last.
 */
function findPlace(
  days: readonly GridSpan[],
  {
    anchorDay,
    held,
    period: [first, last],
    width,
  }: Readonly<
    Pick<UseGridScrollProperties, "anchorDay" | "period" | "width"> & {
      held: HeldPlace | null;
    }
  >,
): number {
  let opening = 0;
  let start = 0;
  let end = 0;

  for (const day of days) {
    if (day.id === held?.day) return day.start + held.fraction * day.width;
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
 * Whether a day is in the period; none is in no period.
 */
function isWithin(
  day: null | string,
  [first, last]: readonly [string, string],
): boolean {
  return day !== null && day >= first && day <= last;
}

/**
 * Scrolls the hours to the morning.
 */
function openHours(root: HTMLElement): void {
  const hour = root.querySelector(
    "[data-slot=event-calendar-time-gutter] > div",
  );
  const height = hour?.getBoundingClientRect().height ?? 0;

  alignRows(root, UPWARD_ATTRIBUTE, {
    top: OPENING_HOUR * (height || HOUR_HEIGHT) - OPENING_MARGIN,
  });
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
