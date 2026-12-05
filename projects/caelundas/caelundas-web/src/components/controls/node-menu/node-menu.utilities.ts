import { createElement } from "react";

import { COUNT_BADGE_CLASS_NAME } from "./node-menu.constants";

import type { NodeRelation, NodeState } from "./node-menu.types";
import type { MouseEvent, ReactNode, SyntheticEvent } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * How many of some tags are in the picks.
 */
export function countPicked(
  tags: readonly string[],
  value: readonly string[],
): number {
  return tags.filter((tag) => value.includes(tag)).length;
}

/**
 * Keeps a press or key from reaching the row beneath, which would pick or open it, or the list's own handlers.
 */
export function keepPress(event: SyntheticEvent): void {
  event.stopPropagation();
}

/**
 * Keeps a press to the button alone, and the focus where it was.
 */
export function swallowPress(event: MouseEvent): void {
  event.stopPropagation();
  event.preventDefault();
}

/**
 * A state as the `aria-checked` of its menu item: `mixed` for some.
 */
export function toAriaChecked(state: NodeState): "mixed" | boolean {
  return state === "indeterminate" ? "mixed" : state === "checked";
}

/**
 * The chip right of a tag counting the tags beneath it that are picked over all of them; none when none are.
 */
export function toCountBadge(picked: number, total: number): ReactNode {
  const text = toCountText(picked, total);

  return text === undefined
    ? null
    : createElement(
        "span",
        {
          "aria-label": `${text} picked beneath`,
          className: COUNT_BADGE_CLASS_NAME,
          "data-slot": "branch-count",
        },
        text,
      );
}

/**
 * The count chip's text: the tags picked beneath a tag over all of them, or nothing when none is.
 */
export function toCountText(picked: number, total: number): string | undefined {
  return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
}

/**
 * The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
 */
export function toggleNodeValues(
  value: readonly string[],
  tags: readonly string[],
): string[] {
  return toNodeState(value, tags) === "checked"
    ? value.filter((entry) => !tags.includes(entry))
    : [...new Set([...value, ...tags])];
}

/**
 * The words of a menu item: its verb, then the tags it takes.
 */
export function toNodeMenuLabel(verb: string, relation: NodeRelation): string {
  return `${verb} by ${relation}`;
}

/**
 * How many of a menu item's tags are picked: all, some or none.
 */
export function toNodeState(
  value: readonly string[],
  tags: readonly string[],
): NodeState {
  let picked = 0;

  for (const tag of tags) {
    if (value.includes(tag)) {
      picked += 1;
    }
  }

  if (picked === 0) {
    return "unchecked";
  }

  return picked === tags.length ? "checked" : "indeterminate";
}

/**
 * The state of each menu item, from the tags each takes and the picks.
 */
export function toNodeStates(
  value: readonly string[],
  relations: Readonly<Record<NodeRelation, readonly string[]>>,
): Record<NodeRelation, NodeState> {
  return {
    children: toNodeState(value, relations.children),
    descendants: toNodeState(value, relations.descendants),
    leaves: toNodeState(value, relations.leaves),
  };
}
