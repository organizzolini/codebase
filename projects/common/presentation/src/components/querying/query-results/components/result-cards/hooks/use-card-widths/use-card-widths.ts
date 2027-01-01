import type {
  UseCardWidthsProperties,
  UseCardWidthsResult,
} from "./use-card-widths.types";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

// 🧩 Hook

/**
 * Widens a grid's cards by whole columns, as the gap beside one is dragged or its keys are pressed.
 */
export function useCardWidths(
  properties: Readonly<UseCardWidthsProperties>,
): UseCardWidthsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const onDoubleClick = (event: MouseEvent<HTMLElement>): void => {
    setWidth(event.currentTarget, 1, properties);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    // With these, the keys are the browser's, such as to go back a page.
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const { columns, width } = readWidth(event.currentTarget);
    const wanted = new Map([
      ["ArrowLeft", width - 1],
      ["ArrowRight", width + 1],
      ["End", columns],
      ["Home", 1],
    ]).get(event.key);
    if (wanted === undefined) return;

    // These keys would scroll the page.
    event.preventDefault();
    setWidth(event.currentTarget, wanted, properties);
  };
  const onPointerDown = (event: PointerEvent<HTMLElement>): void => {
    const { clientX, clientY, currentTarget: handle } = event;
    // A second finger is no drag of its own.
    if (event.button !== 0 || !event.isPrimary) return;

    const { width } = readWidth(handle);
    const { step } = readColumns(handle);
    // The last card of a row has no gap after it to drag, so the one before
    // it widens it, leftwards, once its own card can be no narrower.
    const last = findRowEnd(handle, clientY);
    const lastWidth = last ? readWidth(last).width : 1;
    const drag = new AbortController();
    const { signal } = drag;

    handle.setPointerCapture(event.pointerId);
    handle.addEventListener(
      "pointermove",
      (move: globalThis.PointerEvent) => {
        if (!move.isPrimary) return;
        const wanted = width + Math.round((move.clientX - clientX) / step);

        setWidth(handle, wanted, properties);
        if (last) {
          setWidth(last, lastWidth + Math.max(0, 1 - wanted), properties);
        }
      },
      { signal },
    );
    // Comes however a drag ends.
    handle.addEventListener(
      "lostpointercapture",
      () => {
        drag.abort();
      },
      { signal },
    );
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handle: {
      "aria-orientation": "vertical",
      "aria-valuemin": 1,
      onDoubleClick,
      onKeyDown,
      onPointerDown,
      role: "separator",
      tabIndex: 0,
    },
  };
}

// 🔏 Private Functions

/** The handle of the card across a handle's gap, at a height, if that card ends its row. */
function findRowEnd(
  handle: HTMLElement,
  height: number,
): HTMLElement | undefined {
  const card = handle.parentElement;
  const { gap } = readColumns(handle);
  const right = card?.getBoundingClientRect().right ?? 0;
  const others = card?.parentElement?.querySelectorAll<HTMLElement>(
    ":scope > [data-last] > [role=separator]",
  );

  return [...(others ?? [])].find((other) => {
    const box = other.parentElement?.getBoundingClientRect();

    return (
      box !== undefined &&
      Math.abs(box.left - right) <= gap + 1 &&
      box.top <= height &&
      height <= box.bottom
    );
  });
}

/** The gap between the columns of a handle's grid, and how far apart they begin. */
function readColumns(handle: HTMLElement): { gap: number; step: number } {
  const grid = handle.parentElement?.parentElement ?? handle;
  const [column] = getComputedStyle(grid).gridTemplateColumns.split(" ");
  const gap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;

  return { gap, step: Number.parseFloat(column ?? "") + gap };
}

/** What `useMasonry` told a handle: its card's columns, and the grid's. */
function readWidth(handle: HTMLElement): { columns: number; width: number } {
  return {
    columns: Number(handle.getAttribute("aria-valuemax")),
    width: Number(handle.getAttribute("aria-valuenow")),
  };
}

/** Gives a handle's card as many of the wanted columns as there are, and remembers them. */
function setWidth(
  handle: HTMLElement,
  wanted: number,
  { pack, widths }: Readonly<UseCardWidthsProperties>,
): void {
  const card = handle.parentElement;
  const columns = Number(handle.getAttribute("aria-valuemax"));
  const width = Math.min(Math.max(wanted, 1), columns);
  const isSame = width === Number(handle.getAttribute("aria-valuenow"));
  if (isSame || !widths || !card?.parentElement) return;

  const key = card.dataset["card"] ?? "";

  if (width === 1) {
    widths.delete(key);
    delete card.dataset["width"];
  } else {
    widths.set(key, width);
    card.dataset["width"] = String(width);
  }
  pack(card.parentElement);
}
