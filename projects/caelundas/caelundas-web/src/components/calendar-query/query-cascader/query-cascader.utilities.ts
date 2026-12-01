import type { BranchState, PickModel } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🔏 Private Functions

/**
 * Left on an open row of a tree closes that row; on any other row it closes the row's parent and moves to it; a closed top-level row is left to the list. Handled in the capture phase, so the list's own handler does not also run.
 */
export function closeParentOnLeft(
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
 * How a list of several picks reads and settles them. With branch boxes, a branch above rows that can be picked has one that picks or clears them all and shows ticked, partly or empty by how many are picked; the branch's own value is never a pick, and one picked is read as all its rows.
 */
export function createPickModel(
  items: readonly CascaderNode[],
  context: Readonly<{
    branchBoxes: boolean | undefined;
    canPick: (node: CascaderNode) => boolean;
    selection: PickModel["selectable"];
    value: readonly string[];
  }>,
): PickModel {
  const branches =
    context.branchBoxes === true
      ? listBranchTargets(items, context.canPick)
      : new Map<string, string[]>();
  const isOffered = (node: CascaderNode): boolean =>
    branches.has(node.value) || context.canPick(node);
  const picked = [
    ...new Set([
      ...context.value,
      ...context.value.flatMap((value) => branches.get(value) ?? []),
    ]),
  ];
  const full = findFullBranches(items, picked, isOffered);
  const shown = [...picked, ...full];

  return {
    isOffered,
    selectable: context.branchBoxes === true ? isOffered : context.selection,
    settle: (next) =>
      settleBranchPress(
        settleFullBranches(next, full, { isOffered, items }),
        next,
        { branches, previous: shown },
      ),
    shown,
  };
}

// 🌎 Public Functions

/**
 * The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
 */
export function findAncestorValues(
  items: readonly CascaderNode[],
  picked: readonly string[],
): string[] {
  const ancestors: string[] = [];
  const pending: { node: CascaderNode; path: readonly string[] }[] = [...items]
    .toReversed()
    .map((node) => ({ node, path: [] }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    if (picked.includes(entry.node.value)) {
      ancestors.push(...entry.path);
    }

    const path = [...entry.path, entry.node.value];

    for (const child of (entry.node.children ?? []).toReversed()) {
      pending.push({ node: child, path });
    }
  }

  return [...new Set(ancestors)];
}

/**
 * The row of a value, searched through every branch, or nothing.
 */
export function findCascaderItem(
  items: readonly CascaderNode[],
  value: string,
): CascaderNode | undefined {
  const pending = [...items].toReversed();

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    if (item.value === value) {
      return item;
    }

    pending.push(...(item.children ?? []).toReversed());
  }

  return undefined;
}

/**
 * The branches shown ticked though their own value is not picked: those with every row beneath them that can be offered ticked.
 */
export function findFullBranches(
  items: readonly CascaderNode[],
  value: readonly string[],
  isOffered: (node: CascaderNode) => boolean,
): Set<string> {
  const ticked = new Set(value);
  const full = new Set<string>();
  const states = new Map<string, BranchState>();

  for (const node of listPostOrder(items)) {
    const covered = coverOf(node, states);
    const own = ticked.has(node.value);
    const offered = isOffered(node);

    if (offered && !own && covered === "covered") {
      full.add(node.value);
    }

    states.set(node.value, toState({ covered, offered, own }));
  }

  return full;
}

/**
 * What Left does on the row at a position of the tree as drawn: the row itself to close when it is open, else its parent and how many rows up that is; none for a closed top-level row.
 */
export function findLeftTarget(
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
 * The values after a change, with the earlier ones the list does not offer kept.
 */
export function keepHiddenValues(
  next: readonly string[],
  previous: readonly string[],
  items: readonly CascaderNode[],
): string[] {
  const offered = new Set<string>();
  const pending = [...items];

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    offered.add(item.value);
    pending.push(...(item.children ?? []));
  }

  return [...next, ...previous.filter((value) => !offered.has(value))];
}

/**
 * The branches open before any press: those the owner holds, else those to open at first.
 */
export function listOpenBranches(
  expanded: readonly string[] | undefined,
  defaultExpanded: readonly string[] | undefined,
): string[] {
  return [...(expanded ?? defaultExpanded ?? [])];
}

/**
 * Every node of the trees, each after the nodes beneath it.
 */
export function listPostOrder(items: readonly CascaderNode[]): CascaderNode[] {
  const ordered: CascaderNode[] = [];
  const stack = items.map((node) => ({ node, visited: false })).toReversed();

  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const children = entry.node.children ?? [];

    if (entry.visited || children.length === 0) {
      ordered.push(entry.node);
    } else {
      stack.push({ node: entry.node, visited: true });

      for (const child of children.toReversed()) {
        stack.push({ node: child, visited: false });
      }
    }
  }

  return ordered;
}

/**
 * The expansion props: a tree's are always controlled by its owner's state, so Left can close a branch; other modes pass on what is given.
 */
export function resolveExpansion(
  mode: "columns" | "drill" | "tree",
  context: Readonly<{
    current: readonly string[];
    defaultExpanded: readonly string[] | undefined;
    expanded: readonly string[] | undefined;
    onExpandedChange: ((expanded: string[]) => void) | undefined;
    update: (expanded: string[]) => void;
  }>,
): ReturnType<typeof toExpansion> {
  return mode === "tree"
    ? { expanded: [...context.current], onExpandedChange: context.update }
    : toExpansion(
        context.defaultExpanded,
        context.expanded,
        context.onExpandedChange,
      );
}

/**
 * Which rows can be picked: the ones named, else every row when a pick cascades beneath it, else only leaves.
 */
export function resolveSelectable(
  cascade: boolean,
  selectable: ((node: CascaderNode) => boolean) | undefined,
): "any" | "leaf" | ((node: CascaderNode) => boolean) {
  if (selectable !== undefined) {
    return selectable;
  }

  return cascade ? "any" : "leaf";
}

/**
 * The values to keep after a change: full branches go back out, and a cleared one takes its rows.
 */
export function settleFullBranches(
  next: readonly string[],
  full: ReadonlySet<string>,
  context: Readonly<{
    isOffered: (node: CascaderNode) => boolean;
    items: readonly CascaderNode[];
  }>,
): string[] {
  const kept = new Set(next);
  const cleared = new Set<string>();

  for (const node of listPostOrder(context.items)) {
    // A full branch that is gone while every row it holds stays was itself cleared.
    const below = listPostOrder(node.children ?? []);
    const wasCleared =
      full.has(node.value) &&
      !kept.has(node.value) &&
      below.every((row) => !context.isOffered(row) || kept.has(row.value));

    for (const row of wasCleared ? below : []) {
      cleared.add(row.value);
    }
  }

  return next.filter((value) => !full.has(value) && !cleared.has(value));
}

/**
 * The cascader's expansion props, leaving out the ones not given.
 */
export function toExpansion(
  defaultExpanded: readonly string[] | undefined,
  expanded: readonly string[] | undefined,
  onExpandedChange: ((expanded: string[]) => void) | undefined,
): {
  defaultExpanded?: string[];
  expanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
} {
  return {
    ...(defaultExpanded === undefined
      ? {}
      : { defaultExpanded: [...defaultExpanded] }),
    ...(expanded === undefined ? {} : { expanded: [...expanded] }),
    ...(onExpandedChange === undefined ? {} : { onExpandedChange }),
  };
}

/**
 * The rows marked to draw round radios, every branch beneath them too.
 */
export function toRadioItems(items: readonly CascaderNode[]): CascaderNode[] {
  const marked: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const item of items) {
    marked.push({
      ...item,
      ...(item.children === undefined
        ? {}
        : { children: toRadioItems(item.children) }),
      radio: true,
    });
  }

  return marked;
}

/**
 * The rows a list draws: the items, as round radios when it picks one.
 */
export function toRows(
  items: readonly CascaderNode[],
  radio: boolean | undefined,
): CascaderNode[] {
  return radio === true ? toRadioItems(items) : [...items];
}

/**
 * Whether the rows directly beneath a node that can be ticked are all ticked, some are not, or none can be.
 */
function coverOf(
  node: CascaderNode,
  states: ReadonlyMap<string, BranchState>,
): "covered" | "empty" | "uncovered" {
  let applicable = 0;
  let satisfied = 0;

  for (const child of node.children ?? []) {
    const state = states.get(child.value) ?? "none";

    applicable += state === "none" ? 0 : 1;
    satisfied += state === "full" ? 1 : 0;
  }

  if (applicable === 0) {
    return "empty";
  }

  return applicable === satisfied ? "covered" : "uncovered";
}

/**
 * Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be themselves.
 */
function listBranchTargets(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, string[]> {
  const branches = new Map<string, string[]>();
  const targets = new Map<string, string[]>();

  for (const node of listPostOrder(items)) {
    const below: string[] = [];

    for (const child of node.children ?? []) {
      below.push(...(targets.get(child.value) ?? []));
    }

    if (below.length > 0) {
      branches.set(node.value, below);
    }

    targets.set(
      node.value,
      below.length === 0 && canPick(node) ? [node.value] : below,
    );
  }

  return branches;
}

/**
 * The rows of the tree as drawn, each with its parent and whether it holds rows beneath it; only the rows of open branches are drawn.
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

/**
 * The picks after a press on a branch's box: its rows picked or cleared, never its own value.
 */
function settleBranchPress(
  settled: readonly string[],
  next: readonly string[],
  context: Readonly<{
    branches: ReadonlyMap<string, readonly string[]>;
    previous: readonly string[];
  }>,
): string[] {
  const rows = next
    .filter((value) => !context.previous.includes(value))
    .flatMap((value) => context.branches.get(value) ?? []);

  return [
    ...new Set([
      ...settled.filter((value) => !context.branches.has(value)),
      ...rows,
    ]),
  ];
}

/**
 * A node's state from what lies beneath it: ticked itself, or covered by its rows.
 */
function toState(facts: {
  covered: "covered" | "empty" | "uncovered";
  offered: boolean;
  own: boolean;
}): BranchState {
  if (facts.offered) {
    return facts.own || facts.covered === "covered" ? "full" : "open";
  }

  if (facts.covered === "empty") {
    return "none";
  }

  return facts.covered === "covered" ? "full" : "open";
}
