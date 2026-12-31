import { VALUED_STRIPS } from "../../../../../../query-bar.constants";

import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../../attribute-menu.types";
import type { ColumnFocus } from "../../use-menu-navigation.types";
import type { UseColumnFocusResult } from "./use-column-focus.types";

// 🧩 Hook

/**
 * Moves focus between an attribute menu's columns with the keyboard.
 */
export function useColumnFocus(): UseColumnFocusResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { focusColumn, leaveOnKey, toOpenPath, toSelector };
}

// 🔏 Private Functions

/**
 * Focuses a column: its tab stop, else its first control. A column that is
 * gone leaves the one before, and then the search box.
 */
function focusColumn(
  root: HTMLElement | null,
  { ifLost, level }: ColumnFocus,
): void {
  if (ifLost === true && document.activeElement !== document.body) return;

  for (let at = level; at >= 0; at--) {
    const column = root?.querySelector<HTMLElement>(`[data-level="${at}"]`);
    // A typed column's inputs come before any rows beneath them.
    const row =
      column?.dataset["typed"] === undefined
        ? column?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')
        : null;
    const target =
      row ?? column?.querySelector<HTMLElement>("select, input, button");

    if (target) {
      target.focus();
      // Focusing leaves a column half off a narrow menu where it is.
      // jsdom has no scrolling.
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
      }

      return;
    }
  }

  root?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
}

/**
 * Escape closes the menu. Left leaves the inputs, once there is nothing in them
 * or a calendar to move over.
 */
function leaveOnKey(
  root: HTMLElement | null,
  event: KeyboardEvent,
  onClose: (() => void) | undefined,
): void {
  const { key, target } = event;

  if (key === "Escape") onClose?.();

  if (key !== "ArrowLeft" || !(target instanceof Element)) return;

  const isHeld =
    target.closest('[data-testid="date-picker"]') !== null ||
    (target instanceof HTMLInputElement && target.value !== "");

  if (isHeld || target.closest("[data-typed]") === null) return;

  event.preventDefault();
  focusColumn(root, { level: 1 });
}

/** The path open for a slug or step: it and what is above it, as far as it opens. */
function toOpenPath(
  { attributes, holders, steps }: AttributeIndex,
  strip: AttributeStrip,
  field = "",
): string[] {
  const path: string[] = [];
  // These name an attribute before a step of the same slug.
  const own =
    VALUED_STRIPS.has(strip) && attributes.has(field)
      ? field
      : (steps.get(field) ?? field);

  for (
    let node = attributes.get(own);
    node;
    node = attributes.get(node.parents[0]?.slug ?? "")
  ) {
    // In Select, an attribute may hold nothing to open.
    if (strip !== "select" || holders.has(node.slug)) path.unshift(node.slug);
  }

  return path.slice(0, VALUED_STRIPS.has(strip) ? 2 : 1);
}

/** Finds a row by its id, whatever characters the id holds. */
function toSelector(id: string | undefined): string {
  return `[id="${id ?? ""}"]`;
}
