import { HIDDEN_PLAN, STICKY_TOLERANCE } from "./use-table-sticky.constants";

import type {
  StickyPlan,
  StickyRow,
  UseTableStickyResult,
} from "./use-table-sticky.types";

// 🧩 Hook

/**
 * Keeps a table's header in step with its rows, and hides what of them is under the headings stuck over them.
 */
export function useTableSticky(): UseTableStickyResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { attach: keepClipped };
}

// 🔏 Private Functions

/** Hides what of each row is under the headings stuck over it. */
function clipRows(body: HTMLElement): void {
  const elements = [...body.querySelectorAll<HTMLElement>("tbody > tr")];
  // Every row is read before any is written, so the browser lays out once.
  const rows = readRows(elements, body.getBoundingClientRect().top);
  const pushes = toPushes(rows);
  const stackBottom = toStackBottom(rows, pushes);

  for (const [index, { style }] of elements.entries()) {
    const row = rows[index];

    if (row === undefined) continue;

    const { clip, line, shift } = toPlan(row, pushes.get(index), stackBottom);

    style.clipPath = clip;
    style.borderBottomColor = line;
    style.transform = shift;
  }
}

/** Moves the header sideways with the rows, and clips them where they are. */
function follow({ currentTarget }: Event): void {
  if (!(currentTarget instanceof HTMLElement)) return;

  const head = currentTarget.previousElementSibling;

  if (head !== null) head.scrollLeft = currentTarget.scrollLeft;
  clipRows(currentTarget);
}

/** Clips a box's rows as they scroll and as they change, until detached. */
function keepClipped(body: HTMLElement): () => void {
  // It is told of a change before the browser paints it.
  const observer = new MutationObserver(clipRows.bind(null, body));

  observer.observe(body, { childList: true, subtree: true });
  body.addEventListener("scroll", follow, { passive: true });
  clipRows(body);

  return () => {
    observer.disconnect();
    body.removeEventListener("scroll", follow);
  };
}

/** Where each row is, and the depth of those that are headings. */
function readRows(
  elements: readonly HTMLElement[],
  bodyTop: number,
): StickyRow[] {
  const rows: StickyRow[] = [];

  for (const element of elements) {
    const { bottom, top } = element.getBoundingClientRect();
    const depth = element.dataset["depth"];

    rows.push({
      depth: depth === undefined ? undefined : Number(depth),
      height: bottom - top,
      top: top - bodyTop,
    });
  }

  return rows;
}

/** How a row is drawn, given the share of it pushed up if it is stuck. */
function toPlan(
  { depth = 0, height, top }: StickyRow,
  pushed: number | undefined,
  stackBottom: number,
): StickyPlan {
  const hidden = pushed ?? (stackBottom - top) / height;

  if (hidden >= 1) return HIDDEN_PLAN;

  const clip = hidden > 0 ? `inset(${hidden * 100}% 0 0 0)` : "";

  if (pushed === undefined) return { clip, line: "", shift: "" };

  // Only the lowest heading, whole, draws the line between them and the rows.
  const isLowest = (depth + 1) * height >= stackBottom;

  return {
    clip,
    line: pushed > 0 || !isLowest ? "transparent" : "",
    shift: pushed > 0 ? `translateY(-${pushed * 100}%)` : "",
  };
}

/** The share of each stuck heading, by index, that the next pushed up. */
function toPushes(rows: readonly StickyRow[]): Map<number, number> {
  const pushes = new Map<number, number>();
  /** The headings after a row, no deeper than it, nearest last. */
  const later: { depth: number; top: number }[] = [];

  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const { depth, height = 0, top = 0 } = rows[index] ?? {};

    if (depth === undefined) continue;

    while ((later.at(-1)?.depth ?? -1) > depth) later.pop();

    const bottom = (depth + 1) * height;
    const next = later.at(-1)?.top ?? bottom;

    if (top <= depth * height + STICKY_TOLERANCE) {
      pushes.set(index, (bottom - Math.min(bottom, next)) / height);
    }

    later.push({ depth, top });
  }

  return pushes;
}

/** Where the headings stuck over the rows end. */
function toStackBottom(
  rows: readonly StickyRow[],
  pushes: ReadonlyMap<number, number>,
): number {
  let stackBottom = 0;

  for (const [index, pushed] of pushes) {
    const { depth = 0, height = 0 } = rows[index] ?? {};

    if (pushed < 1) {
      stackBottom = Math.max(stackBottom, (depth + 1 - pushed) * height);
    }
  }

  return stackBottom;
}
