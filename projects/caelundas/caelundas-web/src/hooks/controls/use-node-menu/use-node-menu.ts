import { createElement } from "react";

import { COUNT_BADGE_CLASS_NAME } from "../../../components/controls/node-menu/node-menu.constants";

import type {
  NodeRelation,
  NodeState,
} from "../../../components/controls/node-menu/node-menu.types";
import type { UseNodeMenuResult } from "./use-node-menu.types";
import type { MouseEvent, ReactNode, SyntheticEvent } from "react";

// 🧩 Hook

/**
 * Gives a tag's menu its pick counts, item states and labels, and the press handlers that keep it from the row beneath.
 */
export function useNodeMenu(): UseNodeMenuResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countPicked,
    keepPress,
    swallowPress,
    toAriaChecked,
    toCountBadge,
    toCountText,
    toggleNodeValues,
    toNodeMenuLabel,
    toNodeState,
    toNodeStates,
  };
}

// 🔏 Private Functions

/**
 * How many of some tags are in the picks.
 */
function countPicked(
  tags: readonly string[],
  value: readonly string[],
): number {
  return tags.filter((tag) => value.includes(tag)).length;
}

/**
 * Keeps a press or key from reaching the row beneath, which would pick or open it, or the list's own handlers.
 */
function keepPress(event: SyntheticEvent): void {
  event.stopPropagation();
}

/**
 * Keeps a press to the button alone, and the focus where it was.
 */
function swallowPress(event: MouseEvent): void {
  event.stopPropagation();
  event.preventDefault();
}

/**
 * A state as the `aria-checked` of its menu item: `mixed` for some.
 */
function toAriaChecked(state: NodeState): "mixed" | boolean {
  return state === "indeterminate" ? "mixed" : state === "checked";
}

/**
 * The chip right of a tag counting the tags beneath it that are picked over all of them; none when none are.
 */
function toCountBadge(picked: number, total: number): ReactNode {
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
function toCountText(picked: number, total: number): string | undefined {
  return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
}

/**
 * The picks after a menu item is pressed: its tags all cleared when all were picked, else all added.
 */
function toggleNodeValues(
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
function toNodeMenuLabel(verb: string, relation: NodeRelation): string {
  return `${verb} by ${relation}`;
}

/**
 * How many of a menu item's tags are picked: all, some or none.
 */
function toNodeState(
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
function toNodeStates(
  value: readonly string[],
  relations: Readonly<Record<NodeRelation, readonly string[]>>,
): Record<NodeRelation, NodeState> {
  return {
    children: toNodeState(value, relations.children),
    descendants: toNodeState(value, relations.descendants),
    leaves: toNodeState(value, relations.leaves),
  };
}
