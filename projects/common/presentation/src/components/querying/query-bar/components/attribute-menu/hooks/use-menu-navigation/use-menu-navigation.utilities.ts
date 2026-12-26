import type {
  AttributeIndex,
  AttributeStrip,
} from "../../attribute-menu.types";
import type { ColumnFocus } from "./use-menu-navigation.types";

// 🌎 Public Functions

/**
 * Focuses a column: its tab stop, else its first control. A column that is
 * gone leaves the one before, and then the search box.
 */
export function focusColumn(
  root: HTMLElement | null,
  { ifLost, level }: ColumnFocus,
): void {
  if (ifLost === true && document.activeElement !== document.body) return;

  for (let at = level; at >= 0; at--) {
    const column = root?.querySelector(`[data-level="${at}"]`);
    const target =
      column?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]') ??
      column?.querySelector<HTMLElement>("select, input, button");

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
export function leaveOnKey(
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

/** The path open for a slug: it and what is above it, as far as it opens. */
export function toOpenPath(
  { attributes }: AttributeIndex,
  strip: AttributeStrip,
  slug: string | undefined,
): string[] {
  const path: string[] = [];

  for (
    let node = attributes.get(slug ?? "");
    node;
    node = attributes.get(node.parents?.[0]?.slug ?? "")
  ) {
    path.unshift(node.slug);
  }

  return path.slice(0, strip === "filter" ? 2 : 1);
}

/** Finds a row by its id, whatever characters the id holds. */
export function toSelector(id: string | undefined): string {
  return `[id="${id ?? ""}"]`;
}

// 🔏 Private Functions
