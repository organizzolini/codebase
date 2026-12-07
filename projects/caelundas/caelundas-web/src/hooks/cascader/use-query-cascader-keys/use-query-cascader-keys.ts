import type { UseQueryCascaderKeysResult } from "./use-query-cascader-keys.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Gives what the cascader does on the Left key: close the row, or its parent.
 */
export function useQueryCascaderKeys(): UseQueryCascaderKeysResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { closeParentOnLeft, findLeftTarget };
}

// 🔏 Private Functions

/**
 * Left closes an open row, else moves to and closes its parent; a closed top-level row is left alone. Captured first.
 */
function closeParentOnLeft(
  event: KeyboardEvent<HTMLDivElement>,
  context: Readonly<{
    current: readonly string[];
    items: readonly CascaderNode[];
    update: (expanded: string[]) => void;
  }>,
): void {
  const field = event.target;

  if (
    event.key !== "ArrowLeft" ||
    !(field instanceof HTMLInputElement) ||
    field.value !== "" ||
    field.selectionStart !== 0
  ) {
    return;
  }

  const rows = [
    ...event.currentTarget.querySelectorAll<HTMLElement>('[role="treeitem"]'),
  ];
  const target = findLeftTarget(
    context.items,
    context.current,
    rows.findIndex((row) => Object.hasOwn(row.dataset, "highlighted")),
  );

  if (target === undefined) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  // Up, row by row, while the rows between are still drawn.
  for (let step = 0; step < target.steps; step += 1) {
    field.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "ArrowUp",
      }),
    );
  }

  context.update(context.current.filter((value) => value !== target.parent));
}

/**
 * What Left does on a row: close it when open, else its parent and the rows up; none at the top.
 */
function findLeftTarget(
  items: readonly CascaderNode[],
  expanded: readonly string[],
  position: number,
): undefined | { parent: string; steps: number } {
  const rows = listDrawnRows(items, expanded);
  const focused = rows[position];

  if (focused?.branch === true && expanded.includes(focused.value)) {
    return { parent: focused.value, steps: 0 };
  }

  const parent = focused?.parent;

  return parent === undefined
    ? undefined
    : {
        parent,
        steps: position - rows.findIndex((entry) => entry.value === parent),
      };
}

/**
 * The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
 */
function listDrawnRows(
  items: readonly CascaderNode[],
  expanded: readonly string[],
): { branch: boolean; parent: string | undefined; value: string }[] {
  const rows: { branch: boolean; parent: string | undefined; value: string }[] =
    [];
  const pending: { node: CascaderNode; parent: string | undefined }[] = [
    ...items,
  ]
    .toReversed()
    .map((node) => ({ node, parent: undefined }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    rows.push({
      branch: (entry.node.children ?? []).length > 0,
      parent: entry.parent,
      value: entry.node.value,
    });

    if (expanded.includes(entry.node.value)) {
      for (const child of (entry.node.children ?? []).toReversed()) {
        pending.push({ node: child, parent: entry.node.value });
      }
    }
  }

  return rows;
}
