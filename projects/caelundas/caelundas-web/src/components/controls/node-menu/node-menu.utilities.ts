import { createElement } from "react";

import { COUNT_BADGE_CLASS_NAME } from "./node-menu.constants";

import type { NodeRelation } from "./node-menu.types";
import type { MouseEvent, ReactNode, SyntheticEvent } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The values already in a list with those a menu item adds, each once.
 */
export function addNodeValues(
  value: readonly string[],
  added: readonly string[],
): string[] {
  return [...new Set([...value, ...added])];
}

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
 * Whether a menu item would change nothing: every tag it adds is already in the list, or it adds none.
 */
export function isNodeRelationSpent(
  value: readonly string[],
  added: readonly string[],
): boolean {
  for (const tag of added) {
    if (!value.includes(tag)) {
      return false;
    }
  }

  return true;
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
 * The words of a menu item: its verb, then the tags it takes.
 */
export function toNodeMenuLabel(verb: string, relation: NodeRelation): string {
  return `${verb} by ${relation}`;
}

/**
 * Which menu items would change nothing, from the tags each would add and the picks.
 */
export function toSpentRelations(
  value: readonly string[],
  relations: Readonly<Record<NodeRelation, readonly string[]>>,
): Record<NodeRelation, boolean> {
  return {
    children: isNodeRelationSpent(value, relations.children),
    descendants: isNodeRelationSpent(value, relations.descendants),
    leaves: isNodeRelationSpent(value, relations.leaves),
  };
}
