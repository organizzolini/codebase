import type { NodeRelation } from "./node-menu.types";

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
 * The words of a menu item: its verb, then the tags it takes.
 */
export function toNodeMenuLabel(verb: string, relation: NodeRelation): string {
  return `${verb} by ${relation}`;
}
