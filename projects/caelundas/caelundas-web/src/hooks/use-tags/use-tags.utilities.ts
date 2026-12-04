import {
  getTagStates,
  readDepth,
  readFolder,
  toggleTag,
} from "../../components/controls/filter-tag-editor/event-filter-tag-tree.utilities";

import type { TagCheckState } from "../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The tags with tags beneath them that are picked or hold a pick, which a list opens to show.
 */
export function findPickedBranches(
  tree: readonly FilterOption[],
  states: ReadonlyMap<string, TagCheckState>,
): Set<string> {
  const open = new Set<string>();

  for (const [index, item] of tree.entries()) {
    const next = tree[index + 1];

    if (
      next !== undefined &&
      readDepth(next) > readDepth(item) &&
      states.get(item.value) !== "unchecked"
    ) {
      open.add(item.value);
    }
  }

  return open;
}

/**
 * Moves focus to the row a number of rows from an element, within its list; from the search box, 0 is the first row.
 */
export function focusSibling(element: HTMLElement, step: number): void {
  const scope =
    element.closest("[data-testid='filter-tag-editor']") ??
    element.parentElement;
  const rows = [
    ...(scope?.querySelectorAll<HTMLElement>("[role='option']") ?? []),
  ];
  const index = rows.indexOf(element);

  rows[index === -1 ? 0 : index + step]?.focus();
}

/**
 * The picks after a menu item is pressed where a pick takes all beneath it: its tags all cleared when all read as picked, even through a parent that covers them, else all added.
 */
export function toggleCovered(
  picks: Readonly<{
    cascade: boolean;
    selected: readonly unknown[];
    tree: readonly FilterOption[];
  }>,
  tags: readonly string[],
): unknown[] {
  const { cascade, selected, tree } = picks;

  if (!cascade) {
    return tags.every((tag) => selected.includes(tag))
      ? selected.filter(
          (entry) => typeof entry !== "string" || !tags.includes(entry),
        )
      : [...new Set([...selected, ...tags])];
  }

  const states = getTagStates(tree, selected);
  const clear = tags.every((id) => states.get(id) === "checked");
  let next: unknown[] = [...selected];

  for (const id of tags) {
    if ((getTagStates(tree, next).get(id) === "checked") === clear) {
      next = toggleTag(tree, next, id);
    }
  }

  return next;
}

/**
 * The picks with one tag added, or removed when it is picked, ignoring the tags around it.
 */
export function toggleListed(
  selected: readonly unknown[],
  id: string,
): unknown[] {
  return selected.includes(id)
    ? selected.filter((picked) => picked !== id)
    : [...selected, id];
}

/**
 * The open tags with one opened or closed.
 */
export function toOpened(
  previous: ReadonlySet<string>,
  id: string,
  open: boolean,
): Set<string> {
  const next = new Set(previous);

  if (open) {
    next.add(id);
  } else {
    next.delete(id);
  }

  return next;
}

/**
 * The options that are tags to pick, leaving out the folders that only open.
 */
export function withoutFolders(items: readonly FilterOption[]): FilterOption[] {
  const tags: FilterOption[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const item of items) {
    if (!readFolder(item)) {
      tags.push(item);
    }
  }

  return tags;
}
